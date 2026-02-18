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

// Convex OAuth endpoints
const CONVEX_AUTH_BASE = 'https://auth.convex.dev';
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
        // Generate PKCE code verifier (43-128 characters, URL-safe)
        const codeVerifier = crypto.randomBytes(32).toString('base64url');

        // Generate code challenge (SHA256 hash of verifier, base64url encoded)
        const codeChallenge = crypto
            .createHash('sha256')
            .update(codeVerifier)
            .digest('base64url');

        // Generate anti-CSRF state token (includes userId for validation)
        const statePayload = JSON.stringify({
            userId,
            nonce: crypto.randomBytes(16).toString('hex'),
            timestamp: Date.now()
        });
        const state = Buffer.from(statePayload).toString('base64url');

        // Build authorization URL
        const params = new URLSearchParams({
            client_id: this.clientId,
            redirect_uri: this.redirectUri,
            response_type: 'code',
            code_challenge: codeChallenge,
            code_challenge_method: 'S256',
            state: state,
            // Request team-scoped access (create projects, deploy, read/write data)
            scope: 'team:manage'
        });

        const authUrl = `${CONVEX_AUTH_BASE}/authorize?${params.toString()}`;

        return {
            authUrl,
            state,
            codeVerifier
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
     * Exchange the authorization code for access + refresh tokens
     * @param {string} code - Authorization code from callback
     * @param {string} codeVerifier - PKCE code verifier from initial request
     * @returns {Object} - { accessToken, refreshToken, expiresIn, teamId }
     */
    async exchangeCodeForTokens(code, codeVerifier) {
        const response = await fetch(`${CONVEX_AUTH_BASE}/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'authorization_code',
                client_id: this.clientId,
                client_secret: this.clientSecret,
                code: code,
                redirect_uri: this.redirectUri,
                code_verifier: codeVerifier
            }).toString()
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Token exchange failed:', response.status, errorBody);
            throw new Error(`Token exchange failed: ${response.status}`);
        }

        const data = await response.json();

        return {
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            expiresIn: data.expires_in,
            teamId: data.team_id || null
        };
    }

    /**
     * Refresh an expired access token
     * @param {string} refreshToken - The refresh token
     * @returns {Object} - { accessToken, refreshToken, expiresIn }
     */
    async refreshAccessToken(refreshToken) {
        const response = await fetch(`${CONVEX_AUTH_BASE}/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'refresh_token',
                client_id: this.clientId,
                client_secret: this.clientSecret,
                refresh_token: refreshToken
            }).toString()
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Token refresh failed:', response.status, errorBody);
            throw new Error(`Token refresh failed: ${response.status}`);
        }

        const data = await response.json();

        return {
            accessToken: data.access_token,
            refreshToken: data.refresh_token || refreshToken,
            expiresIn: data.expires_in
        };
    }

    // ==========================================
    // Token Storage (Firestore, encrypted)
    // ==========================================

    /**
     * Store encrypted OAuth tokens in Firestore
     * @param {string} userId - Firebase user ID
     * @param {Object} tokens - { accessToken, refreshToken, expiresIn, teamId }
     */
    async storeUserTokens(userId, tokens) {
        const db = admin.firestore();
        const encryptionKey = process.env.CONVEX_TOKEN_ENCRYPTION_KEY;

        if (!encryptionKey) {
            throw new Error('CONVEX_TOKEN_ENCRYPTION_KEY not configured');
        }

        const encryptedData = {
            accessToken: encryptToken(tokens.accessToken, encryptionKey),
            refreshToken: encryptToken(tokens.refreshToken, encryptionKey),
            expiresAt: Date.now() + (tokens.expiresIn * 1000),
            teamId: tokens.teamId,
            connectedAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        await db.collection('users').doc(userId).collection('integrations').doc('convex').set(encryptedData);
        console.log(`[ConvexService] Stored encrypted tokens for user ${userId}`);
    }

    /**
     * Retrieve and decrypt OAuth tokens from Firestore
     * @param {string} userId - Firebase user ID
     * @returns {Object|null} - Decrypted tokens or null if not connected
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
            const tokens = {
                accessToken: decryptToken(data.accessToken, encryptionKey),
                refreshToken: decryptToken(data.refreshToken, encryptionKey),
                expiresAt: data.expiresAt,
                teamId: data.teamId,
                connectedAt: data.connectedAt,
                isExpired: Date.now() > data.expiresAt
            };

            // Auto-refresh if expired
            if (tokens.isExpired && tokens.refreshToken) {
                console.log(`[ConvexService] Token expired for user ${userId}, refreshing...`);
                const refreshed = await this.refreshAccessToken(tokens.refreshToken);
                await this.storeUserTokens(userId, { ...refreshed, teamId: tokens.teamId });
                return {
                    ...tokens,
                    accessToken: refreshed.accessToken,
                    refreshToken: refreshed.refreshToken || tokens.refreshToken,
                    expiresAt: Date.now() + (refreshed.expiresIn * 1000),
                    isExpired: false
                };
            }

            return tokens;
        } catch (err) {
            console.error(`[ConvexService] Failed to decrypt tokens for user ${userId}:`, err.message);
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
     * Disconnect Convex - revoke tokens and remove from Firestore
     * @param {string} userId - Firebase user ID
     */
    async disconnect(userId) {
        const db = admin.firestore();

        // Try to revoke the token first (best effort)
        try {
            const tokens = await this.getUserTokens(userId);
            if (tokens && tokens.accessToken) {
                await fetch(`${CONVEX_AUTH_BASE}/revoke`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({
                        token: tokens.accessToken,
                        client_id: this.clientId,
                        client_secret: this.clientSecret
                    }).toString()
                });
            }
        } catch (err) {
            console.warn(`[ConvexService] Token revocation failed (continuing cleanup):`, err.message);
        }

        // Delete from Firestore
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
     * Create a new Convex project for a generated app
     * @param {string} userId - Firebase user ID
     * @param {string} projectName - Name for the Convex project
     * @returns {Object} - { projectId, projectSlug }
     */
    async createProject(userId, projectName) {
        const accessToken = await this.getValidAccessToken(userId);
        const tokens = await this.getUserTokens(userId);

        const response = await fetch(`${CONVEX_API_BASE}/v1/teams/${tokens.teamId}/projects`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 64)
            })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Create project failed:', response.status, errorBody);
            throw new Error(`Failed to create Convex project: ${response.status}`);
        }

        const data = await response.json();
        console.log(`[ConvexService] Created project: ${data.id} for user ${userId}`);

        return {
            projectId: data.id,
            projectSlug: data.slug || data.name
        };
    }

    /**
     * Create a deployment within a project
     * @param {string} userId - Firebase user ID
     * @param {string} projectId - Convex project ID
     * @returns {Object} - { deploymentId, deploymentUrl }
     */
    async createDeployment(userId, projectId) {
        const accessToken = await this.getValidAccessToken(userId);

        const response = await fetch(`${CONVEX_API_BASE}/v1/projects/${projectId}/deployments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'production'
            })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('[ConvexService] Create deployment failed:', response.status, errorBody);
            throw new Error(`Failed to create deployment: ${response.status}`);
        }

        const data = await response.json();
        return {
            deploymentId: data.id,
            deploymentUrl: data.url || data.deploymentUrl
        };
    }

    /**
     * Get or create a deploy key for a project deployment
     * @param {string} userId - Firebase user ID
     * @param {string} projectId - Convex project ID
     * @returns {string} - Deploy key
     */
    async getDeployKey(userId, projectId) {
        const accessToken = await this.getValidAccessToken(userId);

        const response = await fetch(`${CONVEX_API_BASE}/v1/projects/${projectId}/deploy_keys`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: `sagawalk-${Date.now()}`
            })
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
        const tokens = await this.getUserTokens(userId);

        const response = await fetch(`${CONVEX_API_BASE}/v1/teams/${tokens.teamId}/projects`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to list projects: ${response.status}`);
        }

        return await response.json();
    }

    /**
     * Full setup flow: Create project → deployment → deploy key
     * Used when generating an app with Convex enabled
     * @param {string} userId - Firebase user ID
     * @param {string} appName - Name of the generated app
     * @returns {Object} - { projectId, deploymentUrl, deployKey, convexUrl }
     */
    async setupProjectForApp(userId, appName) {
        console.log(`[ConvexService] Setting up Convex project for app: ${appName}`);

        // 1. Create project
        const project = await this.createProject(userId, `sagawalk-${appName}`);
        console.log(`[ConvexService] Project created: ${project.projectId}`);

        // 2. Create deployment
        const deployment = await this.createDeployment(userId, project.projectId);
        console.log(`[ConvexService] Deployment created: ${deployment.deploymentId}`);

        // 3. Get deploy key
        const deployKey = await this.getDeployKey(userId, project.projectId);
        console.log(`[ConvexService] Deploy key obtained`);

        return {
            projectId: project.projectId,
            projectSlug: project.projectSlug,
            deploymentId: deployment.deploymentId,
            deploymentUrl: deployment.deploymentUrl,
            deployKey: deployKey,
            convexUrl: deployment.deploymentUrl
        };
    }
}

// Singleton instance
const convexService = new ConvexService();

module.exports = { convexService, ConvexService };
