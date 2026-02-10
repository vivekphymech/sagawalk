/**
 * Security utilities for the AI App Builder
 * Provides cryptographic functions, validation, and anti-tampering measures
 */

// Generate a cryptographically secure ID with custom prefix
export const generateSecureId = (prefix = 'proj') => {
    const uuid = crypto.randomUUID();
    const timestamp = Date.now().toString(36);
    const random = crypto.getRandomValues(new Uint8Array(4))
        .reduce((acc, byte) => acc + byte.toString(16).padStart(2, '0'), '');

    return `${prefix}_${timestamp}_${uuid.slice(0, 8)}_${random}`;
};

// Generate a hash signature for data integrity verification
export const generateSignature = async (data) => {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(JSON.stringify(data));
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Verify data integrity by comparing signatures
export const verifySignature = async (data, expectedSignature) => {
    const currentSignature = await generateSignature(data);
    return currentSignature === expectedSignature;
};

// Secure storage wrapper with integrity checks
export const secureStorage = {
    // Store data with signature
    async set(key, data) {
        const signature = await generateSignature(data);
        const wrappedData = {
            data,
            signature,
            timestamp: Date.now(),
            version: 1
        };
        localStorage.setItem(key, JSON.stringify(wrappedData));
    },

    // Retrieve data and verify integrity
    async get(key) {
        const rawData = localStorage.getItem(key);
        if (!rawData) return null;

        try {
            const wrappedData = JSON.parse(rawData);

            // Check if data has our wrapper format
            if (!wrappedData.signature || !wrappedData.data) {
                console.warn(`[Security] Data at ${key} is not in secure format`);
                return null;
            }

            // Verify signature
            const isValid = await verifySignature(wrappedData.data, wrappedData.signature);
            if (!isValid) {
                console.error(`[Security] Data integrity check FAILED for ${key} - possible tampering detected!`);
                localStorage.removeItem(key);
                return null;
            }

            // Check for old data (optional: expire after 24 hours)
            const MAX_AGE = 24 * 60 * 60 * 1000; // 24 hours
            if (Date.now() - wrappedData.timestamp > MAX_AGE) {
                console.warn(`[Security] Data at ${key} has expired`);
                localStorage.removeItem(key);
                return null;
            }

            return wrappedData.data;
        } catch (error) {
            console.error(`[Security] Failed to parse data at ${key}:`, error);
            return null;
        }
    },

    // Remove data
    remove(key) {
        localStorage.removeItem(key);
    }
};

// Validate component structure to prevent injection
export const validateComponent = (component) => {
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
            /eval\s*\(/gi,
            /Function\s*\(/gi,
            /setTimeout\s*\(\s*['"]/gi,
            /setInterval\s*\(\s*['"]/gi,
            /<script/gi,
            /javascript:/gi,
            /onerror\s*=/gi,
            /onload\s*=/gi,
            /fetch\s*\(\s*['"]http/gi,
            /XMLHttpRequest/gi,
            /process\.env/gi,
            /require\s*\(\s*['"][^'"\s]*['"]\s*\)/gi,
            /__dirname/gi,
            /__filename/gi,
            /child_process/gi,
            /exec\s*\(/gi,
            /spawn\s*\(/gi,
        ];

        for (const pattern of suspiciousPatterns) {
            if (pattern.test(component.code)) {
                errors.push(`Suspicious code pattern detected: ${pattern.source}`);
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

// Sanitize component code - remove potentially dangerous patterns
export const sanitizeComponentCode = (code) => {
    if (typeof code !== 'string') return '';

    // Remove potentially dangerous patterns but keep most React Native code intact
    let sanitized = code
        // Remove eval and Function constructors
        .replace(/\beval\s*\([^)]*\)/gi, '/* removed eval */')
        .replace(/\bnew\s+Function\s*\([^)]*\)/gi, '/* removed Function constructor */')
        // Remove script tags
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        // Remove event handlers in HTML-like strings
        .replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '')
        // Remove javascript: URLs
        .replace(/javascript\s*:/gi, '');

    return sanitized;
};

// Validate project ID format
export const validateProjectId = (projectId) => {
    if (!projectId || typeof projectId !== 'string') {
        return { isValid: false, error: 'Project ID is required' };
    }

    // Check length
    if (projectId.length < 10 || projectId.length > 100) {
        return { isValid: false, error: 'Invalid project ID length' };
    }

    // Check for valid characters (alphanumeric, underscore, hyphen)
    const validPattern = /^[a-zA-Z0-9_-]+$/;
    if (!validPattern.test(projectId)) {
        return { isValid: false, error: 'Project ID contains invalid characters' };
    }

    return { isValid: true };
};

// Rate limiting for client-side operations
export class RateLimiter {
    constructor(maxRequests, windowMs) {
        this.maxRequests = maxRequests;
        this.windowMs = windowMs;
        this.requests = [];
    }

    canMakeRequest() {
        const now = Date.now();
        const windowStart = now - this.windowMs;

        // Remove old requests
        this.requests = this.requests.filter(timestamp => timestamp > windowStart);

        if (this.requests.length >= this.maxRequests) {
            return false;
        }

        this.requests.push(now);
        return true;
    }

    getTimeUntilNextSlot() {
        if (this.requests.length < this.maxRequests) {
            return 0;
        }
        const oldestRequest = Math.min(...this.requests);
        return oldestRequest + this.windowMs - Date.now();
    }
}

// Export a singleton rate limiter for component operations
export const componentRateLimiter = new RateLimiter(30, 60000); // 30 requests per minute

export default {
    generateSecureId,
    generateSignature,
    verifySignature,
    secureStorage,
    validateComponent,
    sanitizeComponentCode,
    validateProjectId,
    RateLimiter,
    componentRateLimiter
};
