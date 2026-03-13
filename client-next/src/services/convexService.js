/**
 * Convex API Service — Frontend client for Convex OAuth + Project endpoints
 * 
 * Handles:
 * - Initiating OAuth flow (opens popup)
 * - Handling callback (exchanges code for tokens)
 * - Checking connection status
 * - Disconnecting Convex
 * - Project management (setup, list)
 * - Database table viewing (proxy through server)
 */

import { auth } from '@/firebase/firebaseconfig';

class ConvexService {
    /**
     * Get the user's auth token for API requests
     */
    async _getToken() {
        const user = auth.currentUser;
        if (!user) throw new Error('Not authenticated');
        return await user.getIdToken();
    }

    /**
     * Make an authenticated API request
     */
    async _request(path, options = {}) {
        const token = await this._getToken();
        const response = await fetch(path, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                ...(options.headers || {})
            }
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Request failed: ${response.status}`);
        }

        return response.json();
    }

    // ==========================================
    // OAuth Flow
    // ==========================================

    /**
     * Check if user has connected their Convex account
     * @returns {Promise<{connected: boolean, teamId?: string}>}
     */
    async getStatus() {
        try {
            return await this._request('/api/convex/status');
        } catch (err) {
            console.error('[ConvexService] Status check failed:', err.message);
            return { connected: false };
        }
    }

    /**
     * Start the OAuth flow — opens a popup for Convex authorization
     * @returns {Promise<boolean>} - true if successfully connected
     */
    async connect() {
        // 1. Get the authorization URL from our server
        const { authUrl } = await this._request('/api/convex/auth-url');

        // 2. Open popup for OAuth
        return new Promise((resolve, reject) => {
            const width = 600;
            const height = 700;
            const left = window.screenX + (window.outerWidth - width) / 2;
            const top = window.screenY + (window.outerHeight - height) / 2;

            const popup = window.open(
                authUrl,
                'convex-oauth',
                `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no`
            );

            if (!popup) {
                reject(new Error('Popup blocked. Please allow popups for this site.'));
                return;
            }

            // Listen for the OAuth callback message from the popup
            const handleMessage = async (event) => {
                // Only accept messages from our origin
                if (event.origin !== window.location.origin) return;

                if (event.data?.type === 'convex-oauth-callback') {
                    window.removeEventListener('message', handleMessage);
                    clearInterval(pollTimer);

                    if (event.data.error) {
                        reject(new Error(`OAuth error: ${event.data.error}`));
                        return;
                    }

                    const { code, state } = event.data;

                    try {
                        // 3. Exchange code for tokens via our server
                        const result = await this._request('/api/convex/callback', {
                            method: 'POST',
                            body: JSON.stringify({ code, state })
                        });

                        resolve(result.success);
                    } catch (err) {
                        reject(err);
                    }
                }
            };

            window.addEventListener('message', handleMessage);

            // Poll to detect if popup was closed manually
            const pollTimer = setInterval(() => {
                if (popup.closed) {
                    clearInterval(pollTimer);
                    window.removeEventListener('message', handleMessage);
                    resolve(false); // User closed the popup
                }
            }, 1000);

            // Timeout after 5 minutes
            setTimeout(() => {
                clearInterval(pollTimer);
                window.removeEventListener('message', handleMessage);
                if (!popup.closed) popup.close();
                reject(new Error('OAuth flow timed out'));
            }, 5 * 60 * 1000);
        });
    }

    /**
     * Disconnect Convex account
     * @returns {Promise<{success: boolean}>}
     */
    async disconnect() {
        return this._request('/api/convex/disconnect', { method: 'POST' });
    }

    // ==========================================
    // Project Management
    // ==========================================

    /**
     * Manually trigger Convex project setup for an app
     * @param {string} conversationId - Conversation/app ID
     * @param {string} appName - Name of the app
     * @returns {Promise<Object>} - Project info (no deploy key)
     */
    async setupProject(conversationId, appName) {
        return this._request('/api/convex/setup-project', {
            method: 'POST',
            body: JSON.stringify({ conversationId, appName })
        });
    }

    /**
     * List user's Convex projects (no secrets included)
     * @returns {Promise<{projects: Array}>}
     */
    async listProjects() {
        try {
            return await this._request('/api/convex/projects');
        } catch (err) {
            console.error('[ConvexService] List projects failed:', err.message);
            return { projects: [] };
        }
    }

    // ==========================================
    // Database Viewer (read-only proxy)
    // ==========================================

    /**
     * Get list of tables in a Convex deployment
     * @param {string} conversationId - Conversation/app ID
     * @returns {Promise<{tables: Array, convexUrl: string}>}
     */
    async getTables(conversationId) {
        return this._request(`/api/convex/projects/${conversationId}/tables`);
    }

    /**
     * Get data from a specific table
     * @param {string} conversationId - Conversation/app ID
     * @param {string} tableName - Table name
     * @param {number} [limit=50] - Max rows to return
     * @returns {Promise<{data: Array, tableName: string}>}
     */
    async getTableData(conversationId, tableName, limit = 50) {
        return this._request(
            `/api/convex/projects/${conversationId}/tables/${encodeURIComponent(tableName)}?limit=${limit}`
        );
    }
}

export const convexService = new ConvexService();
