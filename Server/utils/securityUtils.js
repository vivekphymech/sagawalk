/**
 * Server-side security utilities for validation and sanitization
 */

const crypto = require('crypto');

// ==========================================
// Token Encryption (AES-256-GCM)
// ==========================================

/**
 * Encrypt a token using AES-256-GCM
 * @param {string} token - The plaintext token to encrypt
 * @param {string} encryptionKey - 32-byte hex key
 * @returns {string} - Encrypted token (iv:authTag:ciphertext, all hex-encoded)
 */
const encryptToken = (token, encryptionKey) => {
    if (!token || !encryptionKey) {
        throw new Error('Token and encryption key are required');
    }

    const keyBuffer = Buffer.from(encryptionKey, 'hex');
    if (keyBuffer.length !== 32) {
        throw new Error('Encryption key must be 32 bytes (64 hex characters)');
    }

    const iv = crypto.randomBytes(12); // 96-bit IV for GCM
    const cipher = crypto.createCipheriv('aes-256-gcm', keyBuffer, iv);

    let encrypted = cipher.update(token, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');

    // Format: iv:authTag:ciphertext
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
};

/**
 * Decrypt a token encrypted with AES-256-GCM
 * @param {string} encryptedToken - The encrypted token (iv:authTag:ciphertext)
 * @param {string} encryptionKey - 32-byte hex key
 * @returns {string} - Decrypted plaintext token
 */
const decryptToken = (encryptedToken, encryptionKey) => {
    if (!encryptedToken || !encryptionKey) {
        throw new Error('Encrypted token and encryption key are required');
    }

    const keyBuffer = Buffer.from(encryptionKey, 'hex');
    if (keyBuffer.length !== 32) {
        throw new Error('Encryption key must be 32 bytes (64 hex characters)');
    }

    const parts = encryptedToken.split(':');
    if (parts.length !== 3) {
        throw new Error('Invalid encrypted token format');
    }

    const [ivHex, authTagHex, ciphertext] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', keyBuffer, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
};

// ==========================================
// Convex-Specific Validation
// ==========================================

/**
 * Sanitize AI-generated Convex function code for dangerous patterns
 * @param {string} code - The Convex function code to validate
 * @returns {Object} - { isValid: boolean, errors: string[], sanitized: string }
 */
const sanitizeConvexFunctionCode = (code) => {
    if (typeof code !== 'string') {
        return { isValid: false, errors: ['Code must be a string'], sanitized: '' };
    }

    const errors = [];

    const dangerousPatterns = [
        { pattern: /\beval\s*\(/gi, name: 'eval()' },
        { pattern: /\bnew\s+Function\s*\(/gi, name: 'Function constructor' },
        { pattern: /require\s*\(\s*['"]child_process['"]\)/gi, name: 'child_process' },
        { pattern: /require\s*\(\s*['"]fs['"]\)/gi, name: 'filesystem access' },
        { pattern: /require\s*\(\s*['"]os['"]\)/gi, name: 'os access' },
        { pattern: /require\s*\(\s*['"]net['"]\)/gi, name: 'net access' },
        { pattern: /\bexec\s*\(/gi, name: 'exec()' },
        { pattern: /\bspawn\s*\(/gi, name: 'spawn()' },
        { pattern: /process\.exit/gi, name: 'process.exit' },
        { pattern: /\.\.\//g, name: 'directory traversal (..)' },
        { pattern: /globalThis/gi, name: 'globalThis access' },
        { pattern: /Deno\./gi, name: 'Deno runtime access' },
    ];

    for (const { pattern, name } of dangerousPatterns) {
        if (pattern.test(code)) {
            errors.push(`Dangerous pattern in Convex function: ${name}`);
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
        sanitized: code // We flag but don't modify — reject if dangerous
    };
};


/**
 * Validate component structure to prevent injection attacks
 * @param {Object} component - The component object to validate
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
const validateComponent = (component) => {
    const errors = [];

    // Check required fields
    if (!component.type || typeof component.type !== 'string') {
        errors.push('Component must have a valid type');
    }

    if (!component.name || typeof component.name !== 'string') {
        errors.push('Component must have a valid name');
    }

    // Validate type is one of allowed values
    const allowedTypes = ['button', 'card', 'tabbar', 'auth', 'navigation', 'form', 'list'];
    if (component.type && !allowedTypes.includes(component.type)) {
        errors.push(`Invalid component type: ${component.type}`);
    }

    // Check for suspicious patterns in code
    if (component.code) {
        const suspiciousPatterns = [
            { pattern: /eval\s*\(/gi, name: 'eval()' },
            { pattern: /Function\s*\(/gi, name: 'Function constructor' },
            { pattern: /require\s*\(\s*['"]child_process['"]\)/gi, name: 'child_process require' },
            { pattern: /require\s*\(\s*['"]fs['"]\)/gi, name: 'fs require' },
            { pattern: /require\s*\(\s*['"]os['"]\)/gi, name: 'os require' },
            { pattern: /require\s*\(\s*['"]net['"]\)/gi, name: 'net require' },
            { pattern: /require\s*\(\s*['"]http['"]\)/gi, name: 'http require in component' },
            { pattern: /process\.env/gi, name: 'process.env access' },
            { pattern: /child_process/gi, name: 'child_process import' },
            { pattern: /exec\s*\(/gi, name: 'exec()' },
            { pattern: /spawn\s*\(/gi, name: 'spawn()' },
            { pattern: /execSync/gi, name: 'execSync' },
            { pattern: /spawnSync/gi, name: 'spawnSync' },
            { pattern: /__dirname/gi, name: '__dirname' },
            { pattern: /__filename/gi, name: '__filename' },
            { pattern: /\.\.\/\.\.\/\.\.\//g, name: 'directory traversal' },
            { pattern: /rm\s+-rf/gi, name: 'rm -rf command' },
            { pattern: /curl\s+/gi, name: 'curl command' },
            { pattern: /wget\s+/gi, name: 'wget command' },
        ];

        for (const { pattern, name } of suspiciousPatterns) {
            if (pattern.test(component.code)) {
                errors.push(`Suspicious code pattern detected: ${name}`);
            }
        }
    }

    // Limit name length
    if (component.name && component.name.length > 100) {
        errors.push('Component name is too long (max 100 characters)');
    }

    // Limit code length
    if (component.code && component.code.length > 50000) {
        errors.push('Component code is too long (max 50000 characters)');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Validate an array of components
 * @param {Array} components - Array of components to validate
 * @returns {Object} - { isValid: boolean, invalidComponents: Array }
 */
const validateComponents = (components) => {
    if (!Array.isArray(components)) {
        return { isValid: false, errors: ['Components must be an array'] };
    }

    const invalidComponents = [];

    for (const component of components) {
        const validation = validateComponent(component);
        if (!validation.isValid) {
            invalidComponents.push({
                name: component.name || 'Unknown',
                errors: validation.errors
            });
        }
    }

    return {
        isValid: invalidComponents.length === 0,
        invalidComponents
    };
};

/**
 * Sanitize component code - remove potentially dangerous patterns
 * @param {string} code - The code to sanitize
 * @returns {string} - Sanitized code
 */
const sanitizeComponentCode = (code) => {
    if (typeof code !== 'string') return '';

    // Remove potentially dangerous patterns
    let sanitized = code
        // Remove eval and Function constructors
        .replace(/\beval\s*\([^)]*\)/gi, '/* REMOVED: eval */')
        .replace(/\bnew\s+Function\s*\([^)]*\)/gi, '/* REMOVED: Function constructor */')
        // Remove dangerous requires
        .replace(/require\s*\(\s*['"]child_process['"]\s*\)/gi, '/* REMOVED: child_process */')
        .replace(/require\s*\(\s*['"]fs['"]\s*\)/gi, '/* REMOVED: fs */')
        .replace(/require\s*\(\s*['"]os['"]\s*\)/gi, '/* REMOVED: os */')
        .replace(/require\s*\(\s*['"]net['"]\s*\)/gi, '/* REMOVED: net */')
        // Remove process access
        .replace(/process\.env\.[a-zA-Z_]+/gi, '/* REMOVED: env var */')
        // Remove exec/spawn
        .replace(/\bexec\s*\([^)]*\)/gi, '/* REMOVED: exec */')
        .replace(/\bspawn\s*\([^)]*\)/gi, '/* REMOVED: spawn */');

    return sanitized;
};

/**
 * Validate conversation ID format
 * @param {string} conversationId - The conversation ID to validate
 * @returns {Object} - { isValid: boolean, error?: string }
 */
const validateConversationId = (conversationId) => {
    if (!conversationId || typeof conversationId !== 'string') {
        return { isValid: false, error: 'Conversation ID is required' };
    }

    // Check length
    if (conversationId.length < 10 || conversationId.length > 100) {
        return { isValid: false, error: 'Invalid conversation ID length' };
    }

    // Check for valid characters (alphanumeric, underscore, hyphen)
    const validPattern = /^[a-zA-Z0-9_-]+$/;
    if (!validPattern.test(conversationId)) {
        return { isValid: false, error: 'Conversation ID contains invalid characters' };
    }

    return { isValid: true };
};

/**
 * Validate prompt input
 * @param {string} prompt - The prompt to validate
 * @returns {Object} - { isValid: boolean, error?: string }
 */
const validatePrompt = (prompt) => {
    if (!prompt || typeof prompt !== 'string') {
        return { isValid: false, error: 'Prompt is required' };
    }

    if (prompt.trim().length === 0) {
        return { isValid: false, error: 'Prompt cannot be empty' };
    }

    if (prompt.length > 10000) {
        return { isValid: false, error: 'Prompt is too long (max 10000 characters)' };
    }

    return { isValid: true };
};

/**
 * Rate limiter class for server-side rate limiting
 */
class RateLimiter {
    constructor(maxRequests = 10, windowMs = 60000) {
        this.maxRequests = maxRequests;
        this.windowMs = windowMs;
        this.requests = new Map();
    }

    /**
     * Check if a request should be allowed
     * @param {string} key - Unique identifier (e.g., user ID or IP)
     * @returns {Object} - { allowed: boolean, remaining: number, resetIn: number }
     */
    checkLimit(key) {
        const now = Date.now();
        const windowStart = now - this.windowMs;

        // Get existing requests for this key
        const userRequests = this.requests.get(key) || [];

        // Filter to only recent requests
        const recentRequests = userRequests.filter(timestamp => timestamp > windowStart);

        if (recentRequests.length >= this.maxRequests) {
            const oldestRequest = Math.min(...recentRequests);
            const resetIn = oldestRequest + this.windowMs - now;

            return {
                allowed: false,
                remaining: 0,
                resetIn: Math.ceil(resetIn / 1000)
            };
        }

        // Add current request
        recentRequests.push(now);
        this.requests.set(key, recentRequests);

        return {
            allowed: true,
            remaining: this.maxRequests - recentRequests.length,
            resetIn: Math.ceil(this.windowMs / 1000)
        };
    }

    /**
     * Dual-key rate limit: checks BOTH userId and IP address.
     * Both buckets must pass — defeats account-rotation bypass (new accounts from same IP)
     * and IP-rotation bypass (VPN users who share an account).
     * @param {string} userId - Authenticated user ID
     * @param {string} ip     - Client IP from req (use getClientIp helper)
     * @returns {Object} - { allowed: boolean, remaining: number, resetIn: number }
     */
    checkLimitDual(userId, ip) {
        const userResult = this.checkLimit(`user:${userId}`);
        if (!userResult.allowed) return userResult;

        // Check per-IP bucket using a prefixed key so it doesn't collide with user keys.
        // We allow 3× the per-user quota per IP to accommodate shared NAT/office IPs.
        const ipKey = `ip:${ip}`;
        const now = Date.now();
        const windowStart = now - this.windowMs;
        const ipRequests = (this.requests.get(ipKey) || []).filter(t => t > windowStart);
        const ipMax = this.maxRequests * 3;

        if (ipRequests.length >= ipMax) {
            // Roll back the user-bucket token we just consumed
            const userKey = `user:${userId}`;
            const stored = this.requests.get(userKey) || [];
            this.requests.set(userKey, stored.slice(0, -1));

            const oldestIp = Math.min(...ipRequests);
            return {
                allowed: false,
                remaining: 0,
                resetIn: Math.ceil((oldestIp + this.windowMs - now) / 1000)
            };
        }

        ipRequests.push(now);
        this.requests.set(ipKey, ipRequests);

        return {
            allowed: true,
            remaining: Math.min(userResult.remaining, ipMax - ipRequests.length),
            resetIn: userResult.resetIn
        };
    }

    // Cleanup old entries periodically
    cleanup() {
        const now = Date.now();
        const windowStart = now - this.windowMs;

        for (const [key, requests] of this.requests.entries()) {
            const recentRequests = requests.filter(timestamp => timestamp > windowStart);
            if (recentRequests.length === 0) {
                this.requests.delete(key);
            } else {
                this.requests.set(key, recentRequests);
            }
        }
    }
}

/**
 * Extract the real client IP, honouring the X-Forwarded-For header set by
 * reverse proxies (Nginx, Vercel, Cloudflare, etc.).
 * Falls back to the socket's remote address for direct connections.
 * @param {import('express').Request} req
 * @returns {string}
 */
function getClientIp(req) {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
        // X-Forwarded-For may contain a comma-separated list; the first entry is the client.
        return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || req.ip || 'unknown';
}

// Create rate limiters for different endpoints
const streamPromptRateLimiter = new RateLimiter(6, 60000);    // 6 AI requests per minute — real cost protection for unlimited-plan users
const componentRateLimiter = new RateLimiter(50, 60000);       // 50 requests per minute
const convexRateLimiter = new RateLimiter(10, 60000);          // 10 Convex operations per minute
const recreateAppRateLimiter = new RateLimiter(10, 1200000);    // 10 recreations per 20 minutes (history browsing)
const oauthCallbackRateLimiter = new RateLimiter(5, 300000);   // 5 OAuth callbacks per 5 minutes per IP

// Cleanup every 5 minutes
setInterval(() => {
    streamPromptRateLimiter.cleanup();
    componentRateLimiter.cleanup();
    convexRateLimiter.cleanup();
    recreateAppRateLimiter.cleanup();
    oauthCallbackRateLimiter.cleanup();
}, 5 * 60 * 1000);

module.exports = {
    encryptToken,
    decryptToken,
    sanitizeConvexFunctionCode,
    validateComponent,
    validateComponents,
    sanitizeComponentCode,
    validateConversationId,
    validatePrompt,
    getClientIp,
    RateLimiter,
    streamPromptRateLimiter,
    componentRateLimiter,
    convexRateLimiter,
    recreateAppRateLimiter,
    oauthCallbackRateLimiter,
};
