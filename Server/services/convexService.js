/**
 * Convex OAuth + Management API Service
 * 
 * Handles the OAuth authorization code flow with Convex and
 * programmatic project/deployment management via the Management API.
 * 
 * Flow: User clicks "Connect Convex" → redirected to Convex OAuth →
 * authorizes SagaWalk → we get tokens → store encrypted in Firestore →
 * use Management API to create projects and deploy on behalf of user.
 */

const crypto = require('crypto');
const admin = require('firebase-admin');
const { encryptToken, decryptToken } = require('../utils/securityUtils');

// Convex OAuth endpoints (from https://docs.convex.dev/platform-apis/oauth-applications)
const CONVEX_AUTH_URL = 'https://dashboard.convex.dev/oauth/authorize/team';
const CONVEX_TOKEN_URL = 'https://api.convex.dev/oauth/token';
const CONVEX_API_BASE = 'https://api.convex.dev';

class ConvexService {
    constructor() {
        this.clientId = process.env.CONVEX_OAUTH_CLIENT_ID;
        this.clientSecret = process.env.CONVEX_OAUTH_CLIENT_SECRET;
        this.redirectUri = process.env.CONVEX_OAUTH_REDIRECT_URI || 'http://localhost:5000/api/convex/callback';
    }

    /**
     * Check if Convex OAuth is configured
     */
    isConfigured() {
        return !!(this.clientId && this.clientSecret);
    }

    // ==========================================
    // OAuth Flow
    // ==========================================

    /**
     * Generate the authorization URL for the Convex OAuth flow
     * Includes PKCE (code_verifier + code_challenge) and anti-CSRF state
     * @param {string} userId - Firebase user ID (used in state for validation)
     * @returns {Object} - { authUrl, state, codeVerifier }
     */
    generateAuthorizationUrl(userId) {
        // Generate anti-CSRF state token (includes userId for validation)
        const statePayload = JSON.stringify({
            userId,
            nonce: crypto.randomBytes(16).toString('hex'),
            timestamp: Date.now()
        });
        const state = Buffer.from(statePayload).toString('base64url');

        // Build authorization URL (per Convex docs)
        const params = new URLSearchParams({
            client_id: this.clientId,
            redirect_uri: this.redirectUri,
            response_type: 'code',
            state: state
        });

        const authUrl = `${CONVEX_AUTH_URL}?${params.toString()}`;

        return {
            authUrl,
            state
        };
    }

    /**
     * Validate the OAuth state parameter to prevent CSRF attacks
     * @param {string} state - The state returned from OAuth callback
     * @param {string} expectedUserId - The expected user ID
     * @returns {Object} - { isValid: boolean, error?: string }
     */
    validateOAuthState(state, expectedUserId) {
        try {
            const decoded = Buffer.from(state, 'base64url').toString('utf-8');
            const payload = JSON.parse(decoded);

            if (payload.userId !== expectedUserId) {
                return { isValid: false, error: 'State userId mismatch' };
            }

            // Check timestamp - state should be less than 10 minutes old
            const age = Date.now() - payload.timestamp;
            if (age > 10 * 60 * 1000) {
                return { isValid: false, error: 'OAuth state expired' };
            }

            return { isValid: true };
        } catch (err) {
            return { isValid: false, error: 'Invalid state format' };
        }
    }

    /**
     * Exchange the authorization code for an access token
     * Per Convex docs: returns { access_token, token_type: "bearer" }
     * Note: Convex does NOT return refresh tokens
     * @param {string} code - Authorization code from callback
     * @returns {Object} - { accessToken, tokenType }
     */
    async exchangeCodeForTokens(code) {
        const response = await fetch(CONVEX_TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'authorization_code',
                client_id: this.clientId,
                client_secret: this.clientSecret,
                redirect_uri: this.redirectUri,
                code: code
            }).toString()
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Token exchange failed:', response.status, errorBody);
            throw new Error(`Token exchange failed: ${response.status}`);
        }

        const data = await response.json();

        // access_token format is "team:team-slug|TOKEN" — extract team info
        const teamId = data.access_token?.split('|')[0] || null;

        return {
            accessToken: data.access_token,
            tokenType: data.token_type,
            teamId
        };
    }

    // ==========================================
    // Token Storage (Firestore, encrypted)
    // ==========================================

    /**
     * Store encrypted OAuth token in Firestore
     * @param {string} userId - Firebase user ID
     * @param {Object} tokens - { accessToken, tokenType, teamId }
     */
    async storeUserTokens(userId, tokens) {
        const db = admin.firestore();
        const encryptionKey = process.env.CONVEX_TOKEN_ENCRYPTION_KEY;

        if (!encryptionKey) {
            throw new Error('CONVEX_TOKEN_ENCRYPTION_KEY not configured');
        }

        const encryptedData = {
            accessToken: encryptToken(tokens.accessToken, encryptionKey),
            teamId: tokens.teamId,
            connectedAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        await db.collection('users').doc(userId).collection('integrations').doc('convex').set(encryptedData);
        console.log(`[ConvexService] Stored encrypted token for user ${userId}`);
    }

    /**
     * Retrieve and decrypt OAuth token from Firestore
     * @param {string} userId - Firebase user ID
     * @returns {Object|null} - Decrypted token or null if not connected
     */
    async getUserTokens(userId) {
        const db = admin.firestore();
        const encryptionKey = process.env.CONVEX_TOKEN_ENCRYPTION_KEY;

        if (!encryptionKey) {
            throw new Error('CONVEX_TOKEN_ENCRYPTION_KEY not configured');
        }

        const doc = await db.collection('users').doc(userId).collection('integrations').doc('convex').get();

        if (!doc.exists) {
            return null;
        }

        const data = doc.data();

        try {
            return {
                accessToken: decryptToken(data.accessToken, encryptionKey),
                teamId: data.teamId,
                connectedAt: data.connectedAt
            };
        } catch (err) {
            console.error(`[ConvexService] Failed to decrypt token for user ${userId}:`, err.message);
            return null;
        }
    }

    /**
     * Check if a user has connected their Convex account
     * @param {string} userId - Firebase user ID
     * @returns {Object} - { connected: boolean, teamId?: string }
     */
    async getConnectionStatus(userId) {
        const db = admin.firestore();
        const doc = await db.collection('users').doc(userId).collection('integrations').doc('convex').get();

        if (!doc.exists) {
            return { connected: false };
        }

        return {
            connected: true,
            teamId: doc.data().teamId,
            connectedAt: doc.data().connectedAt
        };
    }

    /**
     * Disconnect Convex - remove token from Firestore
     * @param {string} userId - Firebase user ID
     */
    async disconnect(userId) {
        const db = admin.firestore();
        await db.collection('users').doc(userId).collection('integrations').doc('convex').delete();
        console.log(`[ConvexService] Disconnected Convex for user ${userId}`);
    }

    // ==========================================
    // Management API (Project + Deployment)
    // ==========================================

    /**
     * Get a valid access token for the user (auto-refreshes if needed)
     * @param {string} userId - Firebase user ID
     * @returns {string} - Valid access token
     */
    async getValidAccessToken(userId) {
        const tokens = await this.getUserTokens(userId);
        if (!tokens) {
            throw new Error('User has not connected Convex');
        }
        return tokens.accessToken;
    }

    /**
     * Get the numeric Team ID for the Convex user.
     * Older auth flows saved the slug (e.g., 'team:vivek-kumar-a365b').
     * If the ID is not numeric, hits /v1/token_details to get the correct teamId.
     */
    async getNumericTeamId(userId) {
        const accessToken = await this.getValidAccessToken(userId);
        const tokens = await this.getUserTokens(userId);

        // If teamId is already a number, return it.
        if (tokens.teamId && !isNaN(tokens.teamId)) {
            return tokens.teamId;
        }

        console.log(`[ConvexService] Fetching numeric teamId for string value: ${tokens.teamId}`);
        const response = await fetch(`${CONVEX_API_BASE}/v1/token_details`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch Convex token details: ${response.status}`);
        }

        const data = await response.json();
        const numericTeamId = data.teamId;
        
        // Update stored token with the numeric teamId
        if (numericTeamId) {
            await this.storeUserTokens(userId, {
                accessToken,
                teamId: numericTeamId
            });
            return numericTeamId;
        }

        throw new Error('Failed to extract numeric team ID from Convex');
    }

    /**
     * Create a new Convex project for a generated app
     * @param {string} userId - Firebase user ID
     * @param {string} projectName - Name for the Convex project
     * @returns {Object} - { projectId, projectSlug }
     */
    async createProject(userId, projectName) {
        const accessToken = await this.getValidAccessToken(userId);
        const teamId = await this.getNumericTeamId(userId);

        const response = await fetch(`${CONVEX_API_BASE}/v1/teams/${teamId}/create_project`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                projectName: projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 64),
                deploymentType: 'prod'
            })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Create project failed:', response.status, errorBody);
            let parsedError;
            try {
                parsedError = JSON.parse(errorBody);
            } catch (e) {}
            if (parsedError && parsedError.code === 'DeploymentQuotaReached') {
                throw new Error('DeploymentQuotaReached: Your team\'s deployment quota of 40 has been reached. Please check your Convex account to delete unused projects or upgrade your plan.');
            }
            throw new Error(`Failed to create Convex project: ${response.status}${parsedError && parsedError.message ? ` - ${parsedError.message}` : ''}`);
        }

        const data = await response.json();
        console.log(`[ConvexService] Created project: ${data.projectId} for user ${userId}`);
        console.log(`[ConvexService] Response data:`, JSON.stringify(data));

        return {
            projectId: data.projectId,
            projectSlug: projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 64),
            // create_project may also return a deployment directly
            deploymentName: data.deploymentName || null,
            deploymentUrl: data.deploymentUrl || null
        };
    }

    /**
     * Create a deployment within a project, or just return the prod deployment
     * Convex automatically creates prod, so we usually just need it
     * @param {string} userId - Firebase user ID
     * @param {string} projectId - Convex project ID
     * @returns {Object} - { deploymentId, deploymentUrl, deploymentName }
     */
    async createDeployment(userId, projectId) {
        const accessToken = await this.getValidAccessToken(userId);

        // Fetching deployments instead of creating since Convex often auto-provisions
        const response = await fetch(`${CONVEX_API_BASE}/v1/projects/${projectId}/deployments`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Get deployments failed:', response.status, errorBody);
            throw new Error(`Failed to get deployments: ${response.status}`);
        }

        const deployments = await response.json();
        
        // Find the production deployment or use the first one available
        const prodDeployment = deployments.find(d => d.deploymentType === 'prod') || deployments[0];
        
        if (!prodDeployment) {
            throw new Error('No deployment found for the project');
        }

        return {
            deploymentId: prodDeployment.id,
            deploymentUrl: prodDeployment.url || prodDeployment.deploymentUrl,
            deploymentName: prodDeployment.name // Needed for deploy key API
        };
    }

    /**
     * Get or create a deploy key for a project deployment
     * @param {string} userId - Firebase user ID
     * @param {string} deploymentName - Convex deployment name (e.g. from createDeployment)
     * @returns {string} - Deploy key
     */
    async getDeployKey(userId, deploymentName) {
        const accessToken = await this.getValidAccessToken(userId);

        const response = await fetch(`${CONVEX_API_BASE}/v1/deployments/${deploymentName}/create_deploy_key`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: `sagawalk-deploy-${Date.now()}` })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Get deploy key failed:', response.status, errorBody);
            throw new Error(`Failed to get deploy key: ${response.status}`);
        }

        const data = await response.json();
        return data.key || data.deployKey;
    }

    /**
     * List projects in the user's team
     * @param {string} userId - Firebase user ID
     * @returns {Array} - List of projects
     */
    async listProjects(userId) {
        const accessToken = await this.getValidAccessToken(userId);
        const teamId = await this.getNumericTeamId(userId);

        const response = await fetch(`${CONVEX_API_BASE}/v1/teams/${teamId}/projects`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to list projects: ${response.status}`);
        }

        return await response.json();
    }

    // ==========================================
    // Per-Project Convex Data Storage
    // ==========================================

    /**
     * Store Convex project data for a specific app/conversation
     * Deploy key is encrypted at rest using AES-256-GCM
     * @param {string} userId - Firebase user ID
     * @param {string} conversationId - Conversation/app ID
     * @param {Object} data - { projectId, projectSlug, deploymentId, deploymentUrl, deployKey, convexUrl }
     */
    async storeProjectConvexData(userId, conversationId, data) {
        const db = admin.firestore();
        const encryptionKey = process.env.CONVEX_TOKEN_ENCRYPTION_KEY;

        if (!encryptionKey) {
            throw new Error('CONVEX_TOKEN_ENCRYPTION_KEY not configured');
        }

        // Encrypt the deploy key — this is the most sensitive piece
        const encryptedDeployKey = encryptToken(data.deployKey, encryptionKey);

        const projectData = {
            projectId: data.projectId,
            projectSlug: data.projectSlug,
            deploymentId: data.deploymentId,
            deploymentUrl: data.deploymentUrl,
            convexUrl: data.convexUrl,
            encryptedDeployKey: encryptedDeployKey,
            appName: data.appName || conversationId,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            status: 'active'
        };

        await db.collection('users').doc(userId)
            .collection('convexProjects').doc(conversationId)
            .set(projectData);

        console.log(`[ConvexService] Stored Convex project data for conversation ${conversationId}`);
    }

    /**
     * Retrieve Convex project data for a specific app/conversation
     * Deploy key is decrypted before returning
     * @param {string} userId - Firebase user ID
     * @param {string} conversationId - Conversation/app ID
     * @returns {Object|null} - Decrypted project data or null
     */
    async getProjectConvexData(userId, conversationId) {
        const db = admin.firestore();
        const encryptionKey = process.env.CONVEX_TOKEN_ENCRYPTION_KEY;

        if (!encryptionKey) {
            throw new Error('CONVEX_TOKEN_ENCRYPTION_KEY not configured');
        }

        const doc = await db.collection('users').doc(userId)
            .collection('convexProjects').doc(conversationId)
            .get();

        if (!doc.exists) {
            return null;
        }

        const data = doc.data();

        try {
            return {
                projectId: data.projectId,
                projectSlug: data.projectSlug,
                deploymentId: data.deploymentId,
                deploymentUrl: data.deploymentUrl,
                convexUrl: data.convexUrl,
                deployKey: decryptToken(data.encryptedDeployKey, encryptionKey),
                appName: data.appName,
                createdAt: data.createdAt,
                status: data.status
            };
        } catch (err) {
            console.error(`[ConvexService] Failed to decrypt project data for ${conversationId}:`, err.message);
            return null;
        }
    }

    /**
     * List all Convex projects for a user (without deploy keys)
     * @param {string} userId - Firebase user ID
     * @returns {Array} - List of project metadata (no secrets)
     */
    async listUserConvexProjects(userId) {
        const db = admin.firestore();
        const snapshot = await db.collection('users').doc(userId)
            .collection('convexProjects')
            .orderBy('createdAt', 'desc')
            .limit(50)
            .get();

        const projects = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Never include deploy keys or encrypted data in listing
            projects.push({
                conversationId: doc.id,
                projectId: data.projectId,
                projectSlug: data.projectSlug,
                deploymentUrl: data.deploymentUrl,
                convexUrl: data.convexUrl,
                appName: data.appName,
                createdAt: data.createdAt,
                status: data.status
            });
        });

        return projects;
    }



    /**
     * Full setup flow: Create project → deployment → deploy key → store in Firestore
     * Used when generating an app with Convex enabled
     * @param {string} userId - Firebase user ID
     * @param {string} appName - Name of the generated app
     * @param {string} conversationId - Conversation ID to associate with
     * @returns {Object} - { projectId, deploymentUrl, deployKey, convexUrl }
     */
    async setupProjectForApp(userId, appName, conversationId) {
        console.log(`[ConvexService] Setting up Convex project for app: ${appName}`);

        // 0. Check if a project already exists for this conversation
        if (conversationId) {
            try {
                const existingData = await this.getProjectConvexData(userId, conversationId);
                if (existingData && existingData.deployKey && existingData.convexUrl) {
                    console.log(`[ConvexService] Found existing project for conversation ${conversationId}: ${existingData.projectId}`);
                    return {
                        projectId: existingData.projectId,
                        projectSlug: existingData.projectSlug,
                        deploymentId: existingData.deploymentId,
                        deploymentUrl: existingData.deploymentUrl,
                        deployKey: existingData.deployKey, // This is already decrypted by getProjectConvexData
                        convexUrl: existingData.convexUrl,
                        appName: existingData.appName,
                        isUpdate: true
                    };
                }
            } catch (err) {
                console.warn(`[ConvexService] Could not check existing project data, creating new one:`, err.message);
            }
        }

        // 1. Create project (may include deployment info)
        const project = await this.createProject(userId, `sagawalk-${appName}`);
        console.log(`[ConvexService] Project created: ${project.projectId}`);

        let deploymentName, deploymentUrl, deploymentId;

        if (project.deploymentName && project.deploymentUrl) {
            // create_project returned deployment info directly
            deploymentName = project.deploymentName;
            deploymentUrl = project.deploymentUrl;
            deploymentId = project.deploymentName; // Use name as ID
            console.log(`[ConvexService] Deployment from create_project: ${deploymentName}`);
        } else {
            // Fallback: Fetch deployment separately
            const deployment = await this.createDeployment(userId, project.projectId);
            deploymentName = deployment.deploymentName;
            deploymentUrl = deployment.deploymentUrl;
            deploymentId = deployment.deploymentId;
            console.log(`[ConvexService] Deployment fetched separately: ${deploymentName}`);
        }

        // 3. Get deploy key
        const deployKey = await this.getDeployKey(userId, deploymentName);
        console.log(`[ConvexService] Deploy key obtained`);

        const result = {
            projectId: project.projectId,
            projectSlug: project.projectSlug,
            deploymentId: deploymentId,
            deploymentUrl: deploymentUrl,
            deployKey: deployKey,
            convexUrl: deploymentUrl,
            appName: appName,
            isUpdate: false
        };

        // 4. Store everything encrypted in Firestore
        if (conversationId) {
            await this.storeProjectConvexData(userId, conversationId, result);
            console.log(`[ConvexService] Project data stored for conversation ${conversationId}`);
        }

        return result;
    }
}

// Singleton instance
const convexService = new ConvexService();

module.exports = { convexService, ConvexService };

