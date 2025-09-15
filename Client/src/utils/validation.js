// Client-side validation utilities for Firestore data

export const ValidationError = class extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
};

export const validators = {
  // User data validation
  user: {
    validate(userData) {
      const errors = [];
      
      if (!userData.email || typeof userData.email !== 'string') {
        errors.push(new ValidationError('email', 'Valid email is required'));
      }
      
      if (!userData.name || typeof userData.name !== 'string' || userData.name.trim().length < 1) {
        errors.push(new ValidationError('name', 'Name is required and must be at least 1 character'));
      }
      
      if (userData.name && userData.name.length > 100) {
        errors.push(new ValidationError('name', 'Name must be less than 100 characters'));
      }
      
      return errors;
    }
  },

  // Conversation data validation
  conversation: {
    validate(conversationData) {
      const errors = [];
      
      if (!conversationData.title || typeof conversationData.title !== 'string') {
        errors.push(new ValidationError('title', 'Title is required'));
      }
      
      if (conversationData.title && conversationData.title.length > 200) {
        errors.push(new ValidationError('title', 'Title must be less than 200 characters'));
      }
      
      if (conversationData.userId && typeof conversationData.userId !== 'string') {
        errors.push(new ValidationError('userId', 'Valid user ID is required'));
      }
      
      return errors;
    }
  },

  // Message data validation
  message: {
    validate(messageData) {
      const errors = [];
      
      if (!messageData.role || !['user', 'assistant'].includes(messageData.role)) {
        errors.push(new ValidationError('role', 'Role must be either "user" or "assistant"'));
      }
      
      if (!messageData.content || typeof messageData.content !== 'string') {
        errors.push(new ValidationError('content', 'Message content is required'));
      }
      
      if (messageData.content && messageData.content.length > 50000) {
        errors.push(new ValidationError('content', 'Message content must be less than 50,000 characters'));
      }
      
      if (messageData.conversationId && typeof messageData.conversationId !== 'string') {
        errors.push(new ValidationError('conversationId', 'Valid conversation ID is required'));
      }
      
      return errors;
    }
  }
};

// Sanitization utilities
export const sanitizers = {
  // Sanitize user input to prevent XSS and other attacks
  sanitizeString(str) {
    if (typeof str !== 'string') return '';
    
    return str
      .trim()
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  },

  // Sanitize conversation title
  sanitizeTitle(title) {
    if (typeof title !== 'string') return 'Untitled Conversation';
    
    const sanitized = this.sanitizeString(title);
    return sanitized.length > 0 ? sanitized : 'Untitled Conversation';
  },

  // Sanitize message content (preserve some formatting)
  sanitizeMessageContent(content) {
    if (typeof content !== 'string') return '';
    
    // Allow basic markdown-style formatting but escape HTML
    return content
      .trim()
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
};

// Error handling utilities
export const errorHandlers = {
  // Handle Firestore errors
  handleFirestoreError(error) {
    console.error('Firestore error:', error);
    
    switch (error.code) {
      case 'permission-denied':
        return 'You do not have permission to perform this action.';
      case 'not-found':
        return 'The requested data was not found.';
      case 'already-exists':
        return 'This data already exists.';
      case 'resource-exhausted':
        return 'Too many requests. Please try again later.';
      case 'failed-precondition':
        return 'The operation failed due to a conflict. Please refresh and try again.';
      case 'aborted':
        return 'The operation was aborted due to a conflict. Please try again.';
      case 'out-of-range':
        return 'The data is out of the valid range.';
      case 'unimplemented':
        return 'This feature is not yet implemented.';
      case 'internal':
        return 'An internal error occurred. Please try again later.';
      case 'unavailable':
        return 'The service is currently unavailable. Please try again later.';
      case 'deadline-exceeded':
        return 'The operation took too long. Please try again.';
      case 'unauthenticated':
        return 'You need to sign in to perform this action.';
      case 'invalid-argument':
        return 'Invalid data provided. Please check your input.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  },

  // Handle authentication errors
  handleAuthError(error) {
    console.error('Authentication error:', error);
    
    switch (error.code) {
      case 'auth/user-not-found':
        return 'No account found with this email.';
      case 'auth/wrong-password':
        return 'Incorrect password.';
      case 'auth/invalid-email':
        return 'Invalid email address.';
      case 'auth/user-disabled':
        return 'This account has been disabled.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      case 'auth/popup-closed-by-user':
        return 'Sign-in was cancelled.';
      case 'auth/cancelled-popup-request':
        return 'Only one sign-in popup is allowed at a time.';
      default:
        return 'Authentication failed. Please try again.';
    }
  },

  // Handle network errors
  handleNetworkError(error) {
    console.error('Network error:', error);
    
    if (error.code === 'NETWORK_ERROR' || !navigator.onLine) {
      return 'No internet connection. Please check your network and try again.';
    }
    
    if (error.response) {
      const status = error.response.status;
      switch (status) {
        case 400:
          return 'Bad request. Please check your input.';
        case 401:
          return 'You need to sign in to perform this action.';
        case 403:
          return 'You do not have permission to perform this action.';
        case 404:
          return 'The requested resource was not found.';
        case 429:
          return 'Too many requests. Please try again later.';
        case 500:
          return 'Server error. Please try again later.';
        case 503:
          return 'Service temporarily unavailable. Please try again later.';
        default:
          return 'Network error. Please try again.';
      }
    }
    
    return 'Network error. Please try again.';
  }
};

// Validation wrapper for service functions
export const withValidation = (validator, serviceFn) => {
  return async (...args) => {
    const [data, ...restArgs] = args;
    
    // Validate data
    const errors = validator.validate(data);
    if (errors.length > 0) {
      throw errors[0]; // Throw first validation error
    }
    
    // Sanitize data if needed
    const sanitizedData = { ...data };
    if (data.title && typeof data.title === 'string') {
      sanitizedData.title = sanitizers.sanitizeTitle(data.title);
    }
    if (data.content && typeof data.content === 'string') {
      sanitizedData.content = sanitizers.sanitizeMessageContent(data.content);
    }
    if (data.name && typeof data.name === 'string') {
      sanitizedData.name = sanitizers.sanitizeString(data.name);
    }
    
    // Call service function with sanitized data
    return await serviceFn(sanitizedData, ...restArgs);
  };
};

// Rate limiting utility (client-side)
export const rateLimiter = {
  limits: new Map(),
  
  checkLimit(key, maxRequests = 10, windowMs = 60000) {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!this.limits.has(key)) {
      this.limits.set(key, []);
    }
    
    const requests = this.limits.get(key);
    
    // Remove old requests outside the window
    const recentRequests = requests.filter(timestamp => timestamp > windowStart);
    
    if (recentRequests.length >= maxRequests) {
      throw new Error(`Rate limit exceeded. Please wait before making more requests.`);
    }
    
    // Add current request
    recentRequests.push(now);
    this.limits.set(key, recentRequests);
    
    return true;
  }
};

export default {
  ValidationError,
  validators,
  sanitizers,
  errorHandlers,
  withValidation,
  rateLimiter
};
