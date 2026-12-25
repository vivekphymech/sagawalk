const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express')
const cors = require('cors')
const admin = require('firebase-admin')
const key = require('../config/firebase-service-key.json')
const axios = require('axios')
const OpenAI = require('openai');
const system_prompt = require('./systemprompt')
const { generateComponentContext, generateComponentReminder } = require('./componentPrompt')
const { generateConvexContext } = require('./convexPrompt')
const E2BManager = require('../parser/e2binteg')
const MessageProcessor = require('../parser/messageProcessor')
const { getChoiceContent, getResponseContent } = require('./aiStreamUtils')
const HistorySummarizer = require('./historySummarizer')
const {
  buildProjectContext,
  checkEntryPointHealth,
  collectBuildDiagnostics,
  extractHealingDetails
} = require('./selfHealing')
const PlanAgent = require('./planAgent');
const BlueprintParser = require('./blueprintParser');
const artDirector = require('../RichUIPrompts/artDirector')
const { convexService } = require('../services/convexService')
const app = express();
const fs = require('fs');

// Import security utilities
const {
  validateComponents,
  sanitizeComponentCode,
  validateConversationId,
  validatePrompt,
  getClientIp,
  streamPromptRateLimiter,
  convexRateLimiter,
  recreateAppRateLimiter,
  oauthCallbackRateLimiter,
} = require('../utils/securityUtils');

// Store active sandbox instances
const activeSandboxes = new Map();
const activeSandboxOwners = new Map(); // Track which userId owns each sandbox (keyed by conversationId)
const chatHistories = new Map();
const conversationComponents = new Map(); // Track components per conversation
const pendingOAuthFlows = new Map(); // Track OAuth state + code_verifier per user

// Initialize history summarizer
const historySummarizer = new HistorySummarizer();

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

// ⚠️ CRITICAL: Mount webhook BEFORE express.json().
// Razorpay webhook signature verification requires the raw request body.
// If express.json() runs first, it re-serializes the body and HMAC will fail.
admin.initializeApp({
  credential: admin.credential.cert(key)
})

// Initialize Firestore
const db = admin.firestore();

// Import Firestore services
const { userService, conversationService, messageService, appRecreationService, firestoreUtils } = require('../services/firestoreService');
const componentRoutes = require('../routes/componentRoutes');
const projectRoutes = require('../routes/projectRoutes');
const paymentRoutes = require('../routes/paymentRoutes');
const { paymentService, ensurePlansExist } = require('../services/paymentService');

// ================================
// RAZORPAY WEBHOOK — Raw body required
// Must be registered before express.json() middleware
// ================================
app.post('/api/payment/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['x-razorpay-signature'];
    if (!signature) {
      console.error('[Webhook] Missing x-razorpay-signature header');
      return res.status(400).json({ error: 'Missing signature' });
    }

    // req.body is a Buffer when using express.raw()
    const rawBody = req.body;
    if (!rawBody || !rawBody.length) {
      return res.status(400).json({ error: 'Empty webhook body' });
    }

    try {
      const result = await paymentService.processWebhookEvent(rawBody, signature);
      console.log(`[Webhook] Processed:`, result);
      // Always return 200 quickly — Razorpay retries on non-200
      res.status(200).json({ received: true });
    } catch (err) {
      console.error('[Webhook] Processing error:', err.message);
      // Return 400 only for signature failures (tells Razorpay not to retry invalid payloads)
      if (err.message.includes('Invalid webhook signature')) {
        return res.status(400).json({ error: 'Invalid signature' });
      }
      // For processing errors, still return 200 so Razorpay doesn't retry
      // (we'll detect via the webhook_events collection status='error')
      res.status(200).json({ received: true, warning: 'Processing error logged' });
    }
  }
);

// Now apply JSON body parser for all other routes
app.use(express.json());

const authhandler = async (req, res, next) => {
  console.log('Attempting to authenticate user...');
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).send({ error: 'unauthorized' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).send({ error: 'unauthorized' });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;

    // Store/update user in Firestore from auth token
    try {
      await userService.createOrUpdateUserFromAuth({
        uid: decoded.uid,
        email: decoded.email,
        displayName: decoded.name,
        photoURL: decoded.picture
      });
    } catch (firestoreError) {
      console.error('Error updating user in Firestore:', firestoreError);
      // Don't fail auth if Firestore update fails
    }

    console.log(`Authentication successful for user: ${req.user.name}`);
    next();
  } catch (err) {
    console.error('Authentication failed:', err);
    res.status(401).send({ error: 'unauthorized' })
  }
}

const requireActiveSubscription = async (req, res, next) => {
  try {
    const subscription = await paymentService.getSubscriptionStatus(req.user.uid);
    if (!subscription.hasSubscription) {
      return res.status(402).json({
        error: 'Active subscription required',
        plan: subscription.plan || 'prototype',
        expired: subscription.expired === true
      });
    }

    req.subscription = subscription;
    next();
  } catch (err) {
    console.error('[Payment] Subscription gate failed:', err.message);
    res.status(402).json({ error: 'Active subscription required' });
  }
}

// Helper function to detect if components have changed
function haveComponentsChanged(currentComponents, previousComponents) {
  if (previousComponents.length === 0) {
    return { hasNewComponents: false, newComponents: [] };
  }

  const previousNames = new Set(previousComponents.map(c => c.name));
  const newComponents = currentComponents
    .filter(c => !previousNames.has(c.name))
    .map(c => c.name);

  return {
    hasNewComponents: newComponents.length > 0,
    newComponents
  };
}

// Helper function to strip XML tags/blueprints to keep chat history clean
function stripXmlArtifacts(text) {
  if (!text) return '';
  return text
    .replace(/<sagawalkBlueprint[\s\S]*?<\/sagawalkBlueprint>/gi, '')
    .replace(/<sagawalkArtifact[\s\S]*?<\/sagawalkArtifact>/gi, '')
    .replace(/<sagawalkArtifact[\s\S]*$/gi, '') // handle incomplete tags
    .trim();
}

const ERROR_REPORTER_SOURCE = `import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';

function postRuntimeError(message: string, stack = '', source = '') {
  try {
    if (typeof window !== 'undefined' && window.parent !== window) {
      window.parent.postMessage({
        type: 'APP_RUNTIME_ERROR',
        error: {
          message: String(message || 'Unknown runtime error').substring(0, 500),
          stack: String(stack || '').substring(0, 300),
          source: String(source || ''),
        },
      }, '*');
    }
  } catch (e) {}
}

if (typeof window !== 'undefined' && window.parent !== window) {
  const IGNORE_PATTERNS = [
    'Cannot manually set color scheme',
    'StyleSheet.setFlag',
    'pointerEvents is deprecated',
    'deprecated',
    'DEPRECATED',
    'findDOMNode',
    'componentWillMount',
    'componentWillReceiveProps',
    'Each child in a list should have',
    'Failed to parse source map',
    'ResizeObserver loop',
    'MutationObserver',
    'Non-Error promise rejection',
  ];
  const shouldIgnore = (msg: string) => IGNORE_PATTERNS.some((p) => msg.includes(p));

  window.onerror = (msg, src, _line, _col, err) => {
    const text = String(msg);
    if (shouldIgnore(text)) return;
    postRuntimeError(text, err?.stack || '', src ? String(src).split('/').pop() || '' : '');
  };

  window.addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => {
    const reason = e.reason as { message?: string; stack?: string } | undefined;
    const msg = reason?.message || String(e.reason || 'Unhandled Promise Rejection');
    if (shouldIgnore(msg)) return;
    postRuntimeError(msg, reason?.stack || '');
  });

  const _origErr = console.error;
  console.error = (...args: unknown[]) => {
    _origErr(...args);
    try {
      const text = args
        .map((a) => (typeof a === 'string' ? a : ((a as { message?: string })?.message || JSON.stringify(a))))
        .join(' ');
      if (shouldIgnore(text)) return;
      if (
        text.includes('FATAL') ||
        text.includes('Fatal') ||
        text.includes('Invariant Violation') ||
        text.includes('CONVEX') ||
        text.includes('Convex') ||
        text.includes('Server Error') ||
        text.includes('Uncaught Error') ||
        text.includes('The above error occurred in') ||
        text.includes('Maximum update depth exceeded') ||
        text.includes('Rendered more hooks') ||
        text.includes('Text strings must be rendered')
      ) {
        postRuntimeError(text);
      }
    } catch (e) {}
  };
}

interface ErrorBoundaryProps {
  children?: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

class RootErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    postRuntimeError(error?.message || String(error), info?.componentStack || error?.stack || '');
  }

  render() {
    if (this.state.error) {
      return React.createElement(
        View,
        { style: { flex: 1, backgroundColor: '#120b0d', padding: 24, justifyContent: 'center' } },
        React.createElement(Text, { style: { color: '#f87171', fontSize: 18, fontWeight: '700', marginBottom: 8 } }, 'App Runtime Error'),
        React.createElement(
          ScrollView,
          { style: { maxHeight: 260, backgroundColor: '#1f1215', borderRadius: 10, padding: 12, marginBottom: 16 } },
          React.createElement(Text, { style: { color: '#fecaca', fontSize: 12 } }, this.state.error.message || String(this.state.error))
        ),
        React.createElement(
          TouchableOpacity,
          {
            onPress: () => this.setState({ error: null }),
            style: { backgroundColor: '#ffffff', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
          },
          React.createElement(Text, { style: { color: '#111827', fontWeight: '700', fontSize: 13 } }, 'Retry Render')
        )
      );
    }
    return this.props.children;
  }
}

export function withErrorBoundary<P extends object>(Component: React.ComponentType<P>): React.FC<P> {
  return function WrappedRoot(props: P) {
    return React.createElement(RootErrorBoundary, null, React.createElement(Component, props));
  };
}
`;

async function injectErrorReporter(e2bManager, logTag) {
  try {
    await e2bManager.writeFile('/home/user/errorReporter.ts', ERROR_REPORTER_SOURCE);
    const currentIndex = await e2bManager.sandbox.files.read('/home/user/index.ts');
    if (!currentIndex) return;

    let updatedIndex = currentIndex;
    if (!updatedIndex.includes('errorReporter')) {
      updatedIndex = `import { withErrorBoundary } from './errorReporter';\n${updatedIndex}`;
    } else if (!updatedIndex.includes('withErrorBoundary')) {
      updatedIndex = updatedIndex.replace(
        /import\s+['"]\.\/errorReporter['"];?/,
        `import { withErrorBoundary } from './errorReporter';`
      );
    }

    if (updatedIndex.includes('registerRootComponent(App)')) {
      updatedIndex = updatedIndex.replace(
        'registerRootComponent(App)',
        'registerRootComponent(withErrorBoundary(App))'
      );
    }

    if (updatedIndex !== currentIndex) {
      await e2bManager.writeFile('/home/user/index.ts', updatedIndex);
      console.log(`${logTag} ✅ Error reporter & boundary injected into app`);
    }
  } catch (errReporterErr) {
    console.warn(`${logTag} ⚠️ Could not inject error reporter:`, errReporterErr.message);
  }
}

app.post('/api/auth', authhandler, (req, res) => {
  console.log(`Responding to auth request for user: ${req.user.name}`);
  res.status(200).json({ message: `Welcome to sagawalk ${req.user.name}` })
})

// ==========================================
// Convex OAuth Endpoints
// ==========================================

/**
 * GET /api/convex/auth-url - Generate Convex OAuth authorization URL
 * Returns the URL for the user to authorize SagaWalk to access their Convex account.
 */
app.get('/api/convex/auth-url', authhandler, async (req, res) => {
  const userId = req.user.uid;

  // Rate limit Convex operations
  const rateCheck = convexRateLimiter.checkLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  if (!convexService.isConfigured()) {
    return res.status(503).json({ error: 'Convex integration is not configured on this server' });
  }

  try {
    const { authUrl, state } = convexService.generateAuthorizationUrl(userId);

    // Store state temporarily (expires in 10 min)
    pendingOAuthFlows.set(userId, {
      state,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    console.log(`[Convex] Generated OAuth URL for user ${userId}`);
    res.json({ authUrl });
  } catch (error) {
    console.error('[Convex] Error generating auth URL:', error.message);
    res.status(500).json({ error: 'Failed to generate authorization URL' });
  }
});

/**
 * POST /api/convex/callback - Handle OAuth callback with authorization code
 * Exchanges the code for tokens and stores them encrypted in Firestore.
 */
app.post('/api/convex/callback', authhandler, async (req, res) => {
  const userId = req.user.uid;
  const { code, state } = req.body;

  // Rate limit OAuth callbacks by IP — prevents code-exchange flooding from bots
  const oauthIp = getClientIp(req);
  const oauthRateCheck = oauthCallbackRateLimiter.checkLimit(`ip:${oauthIp}`);
  if (!oauthRateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: oauthRateCheck.resetIn });
  }

  // Validate types and lengths before touching OAuth logic
  if (!code || !state || typeof code !== 'string' || typeof state !== 'string') {
    return res.status(400).json({ error: 'Missing code or state parameter' });
  }
  if (code.length > 512 || state.length > 2048) {
    return res.status(400).json({ error: 'Invalid code or state parameter' });
  }

  // Retrieve pending OAuth flow
  const pending = pendingOAuthFlows.get(userId);
  if (!pending) {
    return res.status(400).json({ error: 'No pending OAuth flow found. Please try connecting again.' });
  }

  // Validate state (anti-CSRF)
  const stateValidation = convexService.validateOAuthState(state, userId);
  if (!stateValidation.isValid) {
    pendingOAuthFlows.delete(userId);
    return res.status(400).json({ error: `Invalid OAuth state: ${stateValidation.error}` });
  }

  // Check if the state matches
  if (state !== pending.state) {
    pendingOAuthFlows.delete(userId);
    return res.status(400).json({ error: 'OAuth state mismatch' });
  }

  // Check expiry
  if (Date.now() > pending.expiresAt) {
    pendingOAuthFlows.delete(userId);
    return res.status(400).json({ error: 'OAuth flow expired. Please try again.' });
  }

  try {
    // Exchange code for tokens
    const tokens = await convexService.exchangeCodeForTokens(code);

    // Store encrypted tokens
    await convexService.storeUserTokens(userId, tokens);

    // Clean up pending flow
    pendingOAuthFlows.delete(userId);

    console.log(`[Convex] Successfully connected Convex for user ${userId}`);
    res.json({ success: true, teamId: tokens.teamId });
  } catch (error) {
    pendingOAuthFlows.delete(userId);
    console.error('[Convex] OAuth callback error:', error.message);
    res.status(500).json({ error: 'Failed to connect Convex account' });
  }
});

/**
 * GET /api/convex/status - Check if user has connected Convex
 */
app.get('/api/convex/status', authhandler, async (req, res) => {
  try {
    const status = await convexService.getConnectionStatus(req.user.uid);
    res.json(status);
  } catch (error) {
    console.error('[Convex] Status check error:', error.message);
    res.status(500).json({ error: 'Failed to check Convex status' });
  }
});

/**
 * POST /api/convex/disconnect - Disconnect Convex account
 */
app.post('/api/convex/disconnect', authhandler, async (req, res) => {
  try {
    await convexService.disconnect(req.user.uid);
    console.log(`[Convex] Disconnected Convex for user ${req.user.uid}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Convex] Disconnect error:', error.message);
    res.status(500).json({ error: 'Failed to disconnect Convex' });
  }
});

/**
 * POST /api/convex/setup-project - Manually trigger Convex project setup for an app
 */
app.post('/api/convex/setup-project', authhandler, async (req, res) => {
  const userId = req.user.uid;
  const { conversationId, appName } = req.body;

  const rateCheck = convexRateLimiter.checkLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  if (!conversationId || typeof conversationId !== 'string' ||
      !appName || typeof appName !== 'string') {
    return res.status(400).json({ error: 'conversationId and appName are required' });
  }

  // Validate conversationId format (reuses existing utility)
  const convIdCheck = validateConversationId(conversationId);
  if (!convIdCheck.isValid) {
    return res.status(400).json({ error: convIdCheck.error });
  }

  // Validate appName: alphanumeric, spaces, dashes, underscores — max 50 chars
  if (!/^[a-zA-Z0-9\s\-_]{1,50}$/.test(appName.trim())) {
    return res.status(400).json({ error: 'Invalid appName — max 50 chars, alphanumeric/spaces/dashes/underscores only' });
  }

  try {
    const result = await convexService.setupProjectForApp(userId, appName, conversationId);
    console.log(`[Convex] Project setup complete for user ${userId}, app: ${appName}`);
    // Return project info WITHOUT the deploy key
    res.json({
      success: true,
      projectId: result.projectId,
      projectSlug: result.projectSlug,
      convexUrl: result.convexUrl,
      deploymentId: result.deploymentId
    });
  } catch (error) {
    console.error('[Convex] Setup project error:', error.message);
    if (error.message.includes('DeploymentQuotaReached')) {
      return res.status(400).json({
        error: 'Your Convex project limit of 40 has been reached. Please check your Convex account to delete unused projects or upgrade your plan.'
      });
    }
    res.status(500).json({ error: 'Failed to setup Convex project' });
  }
});

/**
 * GET /api/convex/projects - List user's Convex projects (no secrets)
 */
app.get('/api/convex/projects', authhandler, async (req, res) => {
  try {
    const projects = await convexService.listUserConvexProjects(req.user.uid);
    res.json({ projects });
  } catch (error) {
    console.error('[Convex] List projects error:', error.message);
    res.status(500).json({ error: 'Failed to list projects' });
  }
});



// Helper function to get files from sandbox
async function getSandboxFiles(e2bManager) {
  if (!e2bManager || !e2bManager.sandbox) {
    throw new Error('Sandbox not found or no longer active');
  }

  // First, let's see what's in /home/user/
  // console.log(`[API] Exploring /home/user/ directory`);
  // const lsResult = await e2bManager.sandbox.commands.run('ls -la /home/user/');

  // Get app files, excluding node_modules, errorReporter, and other dependency folders
  const findResult = await e2bManager.sandbox.commands.run('find /home/user -type f \\( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.json" -o -name "*.css" -o -name "*.html" -o -name "*.md" \\) | grep -v node_modules | grep -v "\\.git" | grep -v "\\.expo" | grep -v "\\.npm" | grep -v "errorReporter.ts" | head -50');

  let filePaths = [];
  if (!findResult.stdout || findResult.stdout.trim() === '') {
    // Try to get files from main app folders directly
    const altResult = await e2bManager.sandbox.commands.run('find /home/user/ -maxdepth 3 -type f \\( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.json" \\) -not -name "errorReporter.ts" ! -path "*/node_modules/*" 2>/dev/null');

    if (altResult.stdout && altResult.stdout.trim() !== '') {
      filePaths = altResult.stdout.trim().split('\n').filter(path => path.length > 0);
    }
  } else {
    filePaths = findResult.stdout.trim().split('\n').filter(path => path.length > 0);
  }

  const files = [];
  // Read content of each file
  for (const filePath of filePaths) {
    try {
      const content = await e2bManager.sandbox.files.read(filePath);
      files.push({
        path: filePath,
        name: filePath.split('/').pop(),
        content: content,
        size: content.length
      });
    } catch (readError) {
      console.warn(`Could not read file ${filePath}:`, readError.message);
      files.push({
        path: filePath,
        name: filePath.split('/').pop(),
        content: `// Error reading file: ${readError.message}`,
        size: 0,
        error: true
      });
    }
  }
  return files;
}

// API endpoint to get files from sandbox
app.get('/api/files/:conversationId', authhandler, requireActiveSubscription, async (req, res) => {
  const conversationId = req.params.conversationId;
  console.log(`[API] Getting files for conversation: ${conversationId}`);

  try {
    if (conversationId.startsWith('temp_')) {
      // For temp IDs, verify the requesting user owns this in-memory sandbox
      const sandboxOwner = activeSandboxOwners.get(conversationId);
      if (sandboxOwner && sandboxOwner !== req.user.uid) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
    } else {
      const ownsConversation = await firestoreUtils.verifyConversationOwnership(conversationId, req.user.uid);
      if (!ownsConversation) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
    }

    const e2bManager = activeSandboxes.get(conversationId);

    if (!e2bManager) {
      return res.status(404).json({ error: 'Sandbox not found or no longer active' });
    }

    const files = await getSandboxFiles(e2bManager);
    console.log(`[API] Retrieved ${files.length} files for conversation ${conversationId}`);
    res.json({ files });

  } catch (error) {
    console.error(`[API] Error getting files for conversation ${conversationId}:`, error);
    res.status(500).json({ error: 'Failed to retrieve files', details: error.message });
  }
})

// New streaming endpoint with security validation
app.post('/api/stream-prompt', authhandler, requireActiveSubscription, async (req, res) => {
  const { prompt, conversationId, components } = req.body;
  const convexEnabled = req.body.convexEnabled === true;
  const userId = req.user.uid;
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  console.log(`[STREAM-${requestId}] Received new streaming prompt request from user: ${userId}`);

  // Set up Server-Sent Events
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || 'http://localhost:3000',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });
  res.flushHeaders(); // Send headers immediately to establish SSE connection

  // Rate limiting check — dual-key (user + IP) to defeat account-rotation and VPN abuse
  const clientIp = getClientIp(req);
  const rateLimitResult = streamPromptRateLimiter.checkLimitDual(userId, clientIp);
  if (!rateLimitResult.allowed) {
    console.log(`[STREAM-${requestId}] Rate limit exceeded for user: ${userId} ip: ${clientIp}`);
    res.write(`data: ${JSON.stringify({
      type: 'error',
      message: `Rate limit exceeded. Please wait ${rateLimitResult.resetIn} seconds before trying again.`,
      requestId
    })}\n\n`);
    res.end();
    return;
  }

  // ========== USAGE LIMIT CHECK ==========
  try {
    const usageCheck = await paymentService.checkUsageLimits(userId);
    if (!usageCheck.allowed) {
      console.log(`[STREAM-${requestId}] Usage limit reached for user ${userId}: ${usageCheck.reason}`);
      res.write(`data: ${JSON.stringify({
        type: 'usage_limit',
        message: usageCheck.reason,
        usage: usageCheck.usage,
        requestId
      })}\n\n`);
      res.end();
      return;
    }
  } catch (usageErr) {
    console.error(`[STREAM-${requestId}] Usage check error:`, usageErr.message);
    res.write(`data: ${JSON.stringify({
      type: 'usage_limit',
      message: 'Unable to verify your subscription. Please try again.',
      requestId
    })}\n\n`);
    res.end();
    return;
  }
  // ========================================

  // Validate prompt
  const promptValidation = validatePrompt(prompt);
  if (!promptValidation.isValid) {
    res.write(`data: ${JSON.stringify({
      type: 'error',
      message: promptValidation.error,
      requestId
    })}\n\n`);
    res.end();
    return;
  }

  // Validate conversation ID if provided
  if (conversationId && !conversationId.startsWith('temp_')) {
    const convValidation = validateConversationId(conversationId);
    if (!convValidation.isValid) {
      res.write(`data: ${JSON.stringify({
        type: 'error',
        message: convValidation.error,
        requestId
      })}\n\n`);
      res.end();
      return;
    }
  }

  // Validate and sanitize components if provided
  let sanitizedComponents = [];
  console.log(`[STREAM-${requestId}] 🧩 Components received:`, components ? components.length : 0);
  if (components && components.length > 0) {
    console.log(`[STREAM-${requestId}] 📦 Component names:`, components.map(c => c.name).join(', '));
    console.log(`[STREAM-${requestId}] 📦 Component types:`, components.map(c => c.type).join(', '));
    console.log(`[STREAM-${requestId}] 📦 Components have code:`, components.map(c => c.code ? `${c.name}: ${c.code.length} chars` : `${c.name}: NO CODE`).join(', '));

    const componentValidation = validateComponents(components);
    if (!componentValidation.isValid) {
      console.log(`[STREAM-${requestId}] ❌ Invalid components detected:`, componentValidation.invalidComponents);
      res.write(`data: ${JSON.stringify({
        type: 'error',
        message: `Invalid components detected: ${componentValidation.invalidComponents.map(c => c.name).join(', ')}`,
        details: componentValidation.invalidComponents,
        requestId
      })}\n\n`);
      res.end();
      return;
    }

    // Sanitize component code
    sanitizedComponents = components.map(c => ({
      ...c,
      code: c.code ? sanitizeComponentCode(c.code) : undefined
    }));
    console.log(`[STREAM-${requestId}] ✅ Sanitized ${sanitizedComponents.length} components successfully`);
  } else {
    console.log(`[STREAM-${requestId}] ℹ️ No components provided in request`);
  }

  let e2bparse = null;

  try {
    // Retrieve existing sandbox and history if available
    e2bparse = activeSandboxes.get(conversationId);
    let history = chatHistories.get(conversationId) || [];

    // Firestore fallback: load clean conversational context when in-memory Map is empty
    // This handles server restarts and race conditions with recreation
    if (history.length === 0 && conversationId && !conversationId.startsWith('temp_')) {
      try {
        console.log(`[STREAM-${requestId}] 📂 Loading history from Firestore for: ${conversationId}`);
        const { messages } = await conversationService.getConversationForRecreation(conversationId);
        if (messages && messages.length > 0) {
          history = messages.map(msg => ({
            role: msg.role === 'assistant' ? 'assistant' : msg.role,
            content: msg.content  // Use clean content, NOT rawResponse — keeps tokens lean
          }));
          chatHistories.set(conversationId, history);
          console.log(`[STREAM-${requestId}] ✅ Loaded ${history.length} messages from Firestore`);
        }
      } catch (firestoreErr) {
        console.warn(`[STREAM-${requestId}] ⚠️ Firestore history load failed:`, firestoreErr.message);
      }
    }

    const isFirstMessage = history.length <= 1;

    // Crucial bugfix: If the client already saved this first message to Firestore, 
    // history will have a length of 1 (containing just 'user' role).
    // This causes consecutive 'user' messages which is invalid. We clear it.
    if (history.length === 1 && history[0].role === 'user') {
      history = [];
    }

    const aiModel = process.env.OPENROUTER_MODEL || 'moonshotai/kimi-k2.5';
    const openrouterClient = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: 'https://openrouter.ai/api/v1',
      timeout: 15 * 60 * 1000,
    });

    let blueprintXml = null;
    if (isFirstMessage) {
      res.write(`data: ${JSON.stringify({ type: 'status', message: 'Planning app architecture...', requestId })}\n\n`);
      try {
        const planAgent = new PlanAgent(openrouterClient);
        blueprintXml = await planAgent.generateBlueprint(prompt, {
          convexEnabled,
          components: sanitizedComponents
        });
        if (blueprintXml) {
          console.log(`[STREAM-${requestId}] ✅ Blueprint generated successfully.`);
          const parser = new BlueprintParser();
          const parsed = parser.parse(blueprintXml);
          if (parsed && parser.validate(parsed)) {
            console.log(`[STREAM-${requestId}] Blueprint validated successfully.`);
          } else {
            console.warn(`[STREAM-${requestId}] Blueprint XML parsed but failed validation.`);
          }
        } else {
          console.warn(`[STREAM-${requestId}] Blueprint generation returned null/empty.`);
        }
      } catch (planError) {
        console.error(`[STREAM-${requestId}] ❌ Blueprint generation error:`, planError.message);
      }
    }

    let fileContext = '';

    // If we have an active sandbox, get current files to provide context
    if (e2bparse) {
      try {
        res.write(`data: ${JSON.stringify({ type: 'status', message: 'Reading current project state...', requestId })}\n\n`);
        const files = await getSandboxFiles(e2bparse);
        if (files.length > 0) {
          fileContext = `\n\nCURRENT PROJECT STATE:\nThe following files currently exist in the project. If you need to modify them, please provide the COMPLETE file content in your response.\n\n`;
          for (const file of files) {
            // Skip large files or irrelevant ones if needed
            if (file.size < 20000) { // Limit file size to avoid token limits
              fileContext += `File: ${file.path}\n\`\`\`${file.path.split('.').pop()}\n${file.content}\n\`\`\`\n\n`;
            }
          }
        }
      } catch (err) {
        console.warn(`[STREAM-${requestId}] Failed to read current files:`, err);
      }
    }

    let finalPrompt = prompt;
    let componentContext = '';

    // OPTIMIZED: Component context caching with change detection
    if (sanitizedComponents && sanitizedComponents.length > 0) {
      // Get previously used components for this conversation
      const previousComponents = conversationComponents.get(conversationId) || [];

      // Detect if components have changed (new additions)
      const componentsChanged = haveComponentsChanged(sanitizedComponents, previousComponents);

      if (isFirstMessage || componentsChanged.hasNewComponents) {
        // First message OR new components added: Send full context
        if (componentsChanged.hasNewComponents) {
          console.log(`[STREAM-${requestId}] 🆕 New components detected: ${componentsChanged.newComponents.join(', ')}`);
          componentContext = generateComponentContext(sanitizedComponents);
          console.log(`[STREAM-${requestId}] 🎨 Full component context (${sanitizedComponents.length} components, ${componentsChanged.newComponents.length} new, ~${Math.ceil(componentContext.length / 4)} tokens)`);
        } else {
          componentContext = generateComponentContext(sanitizedComponents);
          console.log(`[STREAM-${requestId}] 🎨 Full component context (${sanitizedComponents.length} components, ~${Math.ceil(componentContext.length / 4)} tokens)`);
        }

        // Update tracked components
        conversationComponents.set(conversationId, sanitizedComponents.map(c => ({ name: c.name, type: c.type })));
      } else {
        // Continuation with same components: Send minimal reminder
        const componentNames = sanitizedComponents.map(c => c.name).join(', ');
        componentContext = `\n**REMINDER**: Continue using the custom components: ${componentNames}\n`;
        console.log(`[STREAM-${requestId}] 🔗 Component reminder (saved ~${Math.ceil((generateComponentContext(sanitizedComponents).length - componentContext.length) / 4)} tokens)`);
      }

      finalPrompt = `${componentContext}\n---\n## USER REQUEST\n${prompt}`;
    }

    // Add Convex context to system prompt if enabled
    let convexSystemPromptAddition = '';
    if (convexEnabled) {
      console.log(`[STREAM-${requestId}] 🔥 Convex backend enabled`);
      try {
        const convexStatus = await convexService.getConnectionStatus(userId);
        if (!convexStatus.connected) {
          res.write(`data: ${JSON.stringify({
            type: 'error',
            message: 'Please connect your Convex account first (Settings → Connect Convex)',
            requestId
          })}\n\n`);
          res.end();
          return;
        }
        convexSystemPromptAddition = generateConvexContext({ enabled: true });
        console.log(`[STREAM-${requestId}] ✅ Convex context added to system prompt (${convexSystemPromptAddition.length} chars)`);
      } catch (convexErr) {
        console.error(`[STREAM-${requestId}] Failed to check Convex status:`, convexErr.message);
      }
    }

    // Append file context to the prompt if available
    if (fileContext) {
      finalPrompt = `${finalPrompt}\n---\n## CURRENT APP FILES (for context):\n${fileContext}\n\nIMPORTANT: Based on the user's request, modify the existing files or create new ones. If you modify a file, you MUST output the COMPLETE file content. Only output files that need to be changed.`;
    }

    if (blueprintXml) {
      const planAgent = new PlanAgent(null);
      finalPrompt = planAgent.formatBlueprintForBuildAgent(blueprintXml, finalPrompt);
    }

    // Baseten AI client already initialized above

    // Initialize E2B Manager if not already active
    if (!e2bparse) {
      res.write(`data: ${JSON.stringify({ type: 'status', message: 'Setting up development environment...', requestId })}\n\n`);
      e2bparse = new E2BManager();
      await e2bparse.startSandbox();
    } else {
      res.write(`data: ${JSON.stringify({ type: 'status', message: 'Using active development environment...', requestId })}\n\n`);
    }

    // Capture Historical Convex Logs if it's an error prompt
    if (convexEnabled && (prompt.toLowerCase().includes('error') || prompt.toLowerCase().includes('fix') || prompt.toLowerCase().includes('bug'))) {
      try {
        console.log(`[STREAM-${requestId}] 🔍 Reading historical Convex backend logs from sandbox...`);
        res.write(`data: ${JSON.stringify({ type: 'status', message: 'Analyzing backend database errors...', requestId })}\n\n`);
        const logResult = await e2bparse.sandbox.commands.run('cat /tmp/.convex_backend_logs 2>/dev/null || echo ""');
        const logOutput = logResult.stdout || '';
        if (logOutput.trim().length > 0) {
          const recentLogs = logOutput.length > 3500 ? logOutput.substring(logOutput.length - 3500) : logOutput;
          finalPrompt = `${finalPrompt}\n\n## RECENT CONVEX BACKEND LOGS\nThese are the recent logs streaming from the Convex production backend. Read them carefully to diagnose Server Errors or schema mismatches (e.g., missing fields during insert):\n\`\`\`\n${recentLogs}\n\`\`\`\n`;
          console.log(`[STREAM-${requestId}] ✅ Appended Convex logs (${recentLogs.length} chars)`);
        }
      } catch (logErr) {
        console.warn(`[STREAM-${requestId}] ⚠️ Could not fetch background Convex logs:`, logErr.message);
      }
    }

    // Set up message processor for text/XML separation
    const messageProcessor = new MessageProcessor();
    const generatedArtifacts = {
      file: 0,
      folder: 0,
      shell: 0,
      convexFile: 0
    };

    // Listen for intro text from message processor
    messageProcessor.on('introText', (text) => {
      console.log(`[STREAM-${requestId}] Sending intro text (${text.length} chars):`, text.substring(0, 100));
      res.write(`data: ${JSON.stringify({ type: 'intro', content: text, requestId })}\n\n`);
    });

    // Listen for conclusion text from message processor
    messageProcessor.on('conclusionText', (text) => {
      console.log(`[STREAM-${requestId}] Sending conclusion text:`, text.substring(0, 100) + '...');
      res.write(`data: ${JSON.stringify({ type: 'conclusion', content: text.trim(), requestId })}\n\n`);
    });

    // Listen for phase transitions
    messageProcessor.on('phaseTransition', ({ from, to }) => {
      console.log(`[STREAM-${requestId}] Phase transition: ${from} → ${to}`);
      res.write(`data: ${JSON.stringify({ type: 'phase', from, to, requestId })}\n\n`);
    });

    // NOTE: xmlProcessing events from messageProcessor are intentionally NOT sent
    // to the client — the e2bparse.parser 'processing' events below are the
    // authoritative source and already cover file/folder/shell operations.

    // Listen for processing events from the artifact processor
    e2bparse.parser.on('processing', ({ type, message, filePath, command, content }) => {
      if (Object.prototype.hasOwnProperty.call(generatedArtifacts, type)) {
        generatedArtifacts[type] += 1;
      }
      if (type === 'file' && filePath && filePath.includes('convex/')) {
        generatedArtifacts.convexFile += 1;
      }
      res.write(`data: ${JSON.stringify({ type: 'processing', message, processingType: type, filePath, command, requestId })}\n\n`);

      // Stream file content to client when a file is created
      if (type === 'file' && filePath && content) {
        const safeContent = content.length > 50000
          ? content.substring(0, 50000) + '\n// ... truncated ...'
          : content;
        const fileData = {
          path: filePath,
          name: filePath.split('/').pop(),
          content: safeContent,
          size: content.length
        };
        res.write(`data: ${JSON.stringify({ type: 'file_created', file: fileData, requestId })}\n\n`);
      }
    });

    // OPTIMIZED: AI-powered history summarization
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Optimizing context...', requestId })}\n\n`);

    const optimizedHistory = await historySummarizer.optimizeHistory(history);

    if (optimizedHistory.optimized) {
      console.log(`[STREAM-${requestId}] 📊 History optimized: ${optimizedHistory.savedMessages} messages summarized`);
      console.log(`[STREAM-${requestId}] 💾 Token savings: ~${Math.ceil(optimizedHistory.savedMessages * 15000 / 4)} tokens`);
    }

    // Add ART DIRECTOR injection if it's the very first message
    let artDirectorResult = null;
    if (isFirstMessage) {
      console.log(`[STREAM-${requestId}] 🎨 Requesting Art Director design system...`);
      res.write(`data: ${JSON.stringify({ type: 'status', message: 'Art Director crafting unique UI/UX...', requestId })}\n\n`);
      artDirectorResult = await artDirector.getDesignSystem(prompt);
      if (artDirectorResult) {
        console.log(`[STREAM-${requestId}] ✨ Art Director generated code artifacts (tokens: ${artDirectorResult.tokensCode.length} chars, components: ${artDirectorResult.componentsCode.length} chars)`);
      }
    }

    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Generating your app with AI...', requestId })}\n\n`);

    // Write Art Director theme files into the sandbox BEFORE the code LLM runs
    if (artDirectorResult && e2bparse && e2bparse.sandbox) {
      try {
        console.log(`[STREAM-${requestId}] 📁 Writing theme files to sandbox...`);
        // Create the theme directory
        await e2bparse.sandbox.commands.run('mkdir -p /home/user/app/theme');
        // Write tokens.ts
        await e2bparse.sandbox.files.write('/home/user/app/theme/tokens.ts', artDirectorResult.tokensCode);
        // Write components.tsx
        await e2bparse.sandbox.files.write('/home/user/app/theme/components.tsx', artDirectorResult.componentsCode);
        console.log(`[STREAM-${requestId}] ✅ Theme files written to sandbox`);

        // Also add them to fileContext so the code LLM sees them as existing files
        if (!fileContext) fileContext = '\n\nCURRENT PROJECT STATE:\nThe following files currently exist in the project.\n\n';
        fileContext += `File: /home/user/app/theme/tokens.ts\n\`\`\`ts\n${artDirectorResult.tokensCode}\n\`\`\`\n\n`;
        fileContext += `File: /home/user/app/theme/components.tsx\n\`\`\`tsx\n${artDirectorResult.componentsCode}\n\`\`\`\n\n`;

        // Send the theme files to the client as well
        res.write(`data: ${JSON.stringify({
          type: 'file_created',
          file: {
            path: '/home/user/app/theme/tokens.ts',
            name: 'tokens.ts',
            content: artDirectorResult.tokensCode,
            size: artDirectorResult.tokensCode.length
          },
          requestId
        })}\n\n`);
        res.write(`data: ${JSON.stringify({
          type: 'file_created',
          file: {
            path: '/home/user/app/theme/components.tsx',
            name: 'components.tsx',
            content: artDirectorResult.componentsCode,
            size: artDirectorResult.componentsCode.length
          },
          requestId
        })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'processing', message: 'Created app/theme/tokens.ts', processingType: 'file', filePath: 'app/theme/tokens.ts', requestId })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'processing', message: 'Created app/theme/components.tsx', processingType: 'file', filePath: 'app/theme/components.tsx', requestId })}\n\n`);
      } catch (themeErr) {
        console.error(`[STREAM-${requestId}] ⚠️ Failed to write theme files:`, themeErr.message);
      }
    }

    // Prepare messages for Baseten AI with optimized history
    let systemContent = convexSystemPromptAddition
      ? `${system_prompt}\n\n${convexSystemPromptAddition}`
      : system_prompt;

    if (!convexEnabled) {
      systemContent += `

## Convex Backend Is Disabled For This Request
- Do not import from "convex/react", "@convex-dev/auth/react", or any "convex/*" module.
- Do not create a "convex/" directory.
- Do not import "convex/_generated/api" or any relative path ending in "convex/_generated/api".
- If the user asks for persistence while Convex is disabled, implement local React state or mock data only.
- App.tsx must only wire the Expo app, navigation, StatusBar, and global.css unless the user has explicitly enabled the Convex backend toggle.`;
    }

    // Inject the Art Director's usage rules (NOT prose — concise imperative rules)
    if (artDirectorResult && artDirectorResult.usageRules) {
      systemContent += `

## 🎨 CRITICAL: DESIGN THEME FILES (PRE-CREATED — USE THEM)
The files \`app/theme/tokens.ts\` and \`app/theme/components.tsx\` have been pre-created in the project.
They contain the app's complete design system: colors, spacing, typography, and styled components (Card, ListRow, EmptyState, HeroSection, StatDisplay).

**STYLING RULES WHEN DESIGN SYSTEM IS ACTIVE (CRITICAL):**
1. **NO NATIVEWIND/TAILWIND UTILITY CLASSES FOR COLORS & BORDERS:** Do NOT use Tailwind classes like \`bg-white\`, \`bg-gray-100\`, \`text-gray-800\`, \`border-gray-200\`, \`shadow-md\` or custom colors.
2. **USE INLINE STYLE PROP:** All colors, background colors, borders, and margins must be styled using the standard React Native \`style\` prop, referencing the theme object. E.g., \`style={{ backgroundColor: theme.colors.background, padding: theme.spacing.screenEdge }}\`.
3. **MANDATORY THEME COMPONENTS:** Use the custom \`<Card>\` component for ALL content card panels. Use \`<ListRow>\` for list rows. Use \`<EmptyState>\` for empty sections. Use \`<HeroSection>\` for the home page header.
4. **MANDATORY THEME FONTS:** Every single \`<Text>\`, \`<TextInput>\`, and \`<Button>\` component MUST have its font-family explicitly set:
   - For headings/bold: \`style={{ fontFamily: theme.typography.fontFamilyBold, fontWeight: theme.typography.headlineWeight }}\`
   - For body text: \`style={{ fontFamily: theme.typography.fontFamily, color: theme.colors.textSecondary }}\`
   - For stats/codes: \`style={{ fontFamily: theme.typography.fontFamilyMono, color: theme.colors.primary }}\`
5. **STYLE PROP WITH CUSTOM COMPONENTS:** The custom components (like \`<Card>\`) accept standard React Native style props typed as \`StyleProp<ViewStyle>\`. You can safely pass array styles directly (e.g. \`style={[styles.card, active && styles.activeCard]}\`) without typescript errors.

${artDirectorResult.usageRules}
`;
    }

    // Add summary of old messages to system instruction if present
    if (optimizedHistory.summary) {
      systemContent += `\n\n## Previous Conversation Summary\n\n${optimizedHistory.summary}\n\n---\n`;
    }

    // Build messages array (history + current message)
    const chatMessages = [{ role: 'system', content: systemContent }];

    // Add recent messages in full (OpenAI uses 'user' and 'assistant' roles)
    optimizedHistory.recentMessages.forEach(msg => {
      chatMessages.push({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      });
    });

    // Add current user message
    chatMessages.push({ role: 'user', content: finalPrompt });

    // Log token estimates
    const allText = chatMessages.map(m => m.content).join('');
    const totalTokenEstimate = historySummarizer.estimateTokens(allText);
    console.log(`[STREAM-${requestId}] 📈 Total context tokens (estimated): ${totalTokenEstimate}`);
    console.log(`[STREAM-${requestId}] 📋 Message breakdown: System(1+summary) + Recent(${optimizedHistory.recentMessages.length}) + Current(1)`);

    // Generate content stream using OpenRouter (OpenAI-compatible API)
    const stream = await openrouterClient.chat.completions.create({
      model: aiModel,
      messages: chatMessages,
      stream: true,
      max_tokens: 70000,
    });

    // Process stream
    let chunkCount = 0;
    let modelResponse = '';
    let finishReason = null;

    for await (const chunk of stream) {
      const choice = chunk.choices[0];
      if (choice?.finish_reason) {
        finishReason = choice.finish_reason;
      }
      const content = choice?.delta?.content || '';

      if (content) {
        modelResponse += content;
        chunkCount++;

        // Process chunk through message processor for text/XML separation
        messageProcessor.processChunk(content);

        // Also process through E2B for actual file operations
        await e2bparse.processChunk(content);
      }
    }

    console.log(`[STREAM-${requestId}] Primary stream finished (finish_reason: ${finishReason || 'unknown'}, chars: ${modelResponse.length}, files: ${generatedArtifacts.file})`);

    // Automatic continuation if output truncated or App.tsx was never updated from the template placeholder
    const MAX_CONTINUATION_TURNS = 2;
    for (let turn = 1; turn <= MAX_CONTINUATION_TURNS; turn++) {
      const pendingInfo = e2bparse.getPendingArtifactInfo();
      const entryPointIssue = generatedArtifacts.file > 0 ? await checkEntryPointHealth(e2bparse) : null;
      const needsContinuation = finishReason === 'length' || Boolean(pendingInfo) || Boolean(entryPointIssue);

      if (!needsContinuation) {
        break;
      }

      console.warn(`[STREAM-${requestId}] ⚠️ Incomplete generation detected before finalizing (turn ${turn}/${MAX_CONTINUATION_TURNS}, finish_reason=${finishReason}, pending=${pendingInfo?.filePath || 'none'}, entryIssue=${Boolean(entryPointIssue)})`);
      res.write(`data: ${JSON.stringify({ type: 'status', message: 'Completing remaining app files...', requestId })}\n\n`);

      e2bparse.resetParserBuffer();

      const existingFiles = await getSandboxFiles(e2bparse);
      const existingPaths = existingFiles
        .map(f => f.path.replace(/^\/home\/user\//, ''))
        .filter(Boolean);

      const continuationPrompt = [
        'Your previous response was cut off before finishing the application.',
        pendingInfo?.filePath
          ? `The file "${pendingInfo.filePath}" was truncated mid-output and was NOT saved. Output the COMPLETE "${pendingInfo.filePath}" file first.`
          : '',
        entryPointIssue
          ? `Root entry status: ${entryPointIssue}`
          : '',
        `Files currently present in the project:\n${existingPaths.map(p => `- ${p}`).join('\n')}`,
        'Continue directly with <sagawalkArtifact type="file" filePath="..."> tags to:',
        '1. Output any truncated/unfinished file in full,',
        '2. Create any remaining missing screens or navigation files (such as app/navigation/AppNavigator.tsx),',
        '3. Output the complete root App.tsx file that renders the app.',
        'Do NOT repeat files that are already complete and valid. Start immediately with the first <sagawalkArtifact> tag, and end with a 1-2 sentence summary after the final </sagawalkArtifact>.'
      ].filter(Boolean).join('\n\n');

      const continuationMessages = [
        { role: 'system', content: systemContent },
        ...chatMessages.slice(1),
        { role: 'assistant', content: modelResponse.slice(-12000) },
        { role: 'user', content: continuationPrompt }
      ];

      const contStream = await openrouterClient.chat.completions.create({
        model: aiModel,
        messages: continuationMessages,
        stream: true,
        max_tokens: 40000,
      });

      finishReason = null;
      let contResponse = '';
      for await (const chunk of contStream) {
        const choice = chunk.choices[0];
        if (choice?.finish_reason) {
          finishReason = choice.finish_reason;
        }
        const content = choice?.delta?.content || '';
        if (content) {
          contResponse += content;
          modelResponse += content;
          messageProcessor.processChunk(content);
          await e2bparse.processChunk(content);
        }
      }

      console.log(`[STREAM-${requestId}] Continuation turn ${turn} finished (finish_reason: ${finishReason || 'unknown'}, added chars: ${contResponse.length}, total files: ${generatedArtifacts.file})`);

      if (!contResponse.includes('<sagawalkArtifact')) {
        break;
      }
    }

    // Finalize the message processor so accumulated conclusion text gets emitted
    messageProcessor.finalize();


    // Update chat history
    const cleanAssistantContent = stripXmlArtifacts(modelResponse);
    let newHistory = [...history, { role: "user", content: prompt }, { role: "assistant", content: cleanAssistantContent }];
    chatHistories.set(conversationId, newHistory);

    // ==========================================
    // Convex Backend Deploy (if enabled)
    // ==========================================
    let convexDeployResult = null;
    if (convexEnabled) {
      try {
        res.write(`data: ${JSON.stringify({ type: 'convex_setup', message: 'Creating Convex project...', requestId })}\n\n`);
        console.log(`[STREAM-${requestId}] 🔥 Setting up Convex project...`);

        // Derive a clean app name from the prompt
        const appName = prompt.split(' ').slice(0, 4).join('-')
          .toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30) || 'app';

        // Create project + deployment + deploy key via Management API
        const convexProject = await convexService.setupProjectForApp(userId, appName, conversationId);

        res.write(`data: ${JSON.stringify({ type: 'convex_deploying', message: 'Deploying Convex backend...', requestId })}\n\n`);
        console.log(`[STREAM-${requestId}] 🔥 Deploying Convex backend to ${convexProject.convexUrl}`);

        // Deploy the AI-generated convex/ files from the sandbox
        convexDeployResult = await e2bparse.deployConvexBackend(
          convexProject.deployKey,
          convexProject.convexUrl,
          convexProject.isUpdate
        );

        if (convexDeployResult.success) {

          res.write(`data: ${JSON.stringify({
            type: 'convex_deployed',
            message: 'Convex backend deployed successfully! ✅',
            convexUrl: convexProject.convexUrl,
            requestId
          })}\n\n`);
          console.log(`[STREAM-${requestId}] ✅ Convex deployed in ${convexDeployResult.duration}ms`);
        } else {
          res.write(`data: ${JSON.stringify({
            type: 'convex_error',
            message: 'Convex deployed with warnings — your app may still work',
            requestId
          })}\n\n`);
          console.warn(`[STREAM-${requestId}] ⚠️ Convex deploy had warnings`);
        }
      } catch (convexErr) {
        const fullErrorLog = `${convexErr.message}\n${convexErr.stderr || ''}\n${convexErr.stdout || ''}`;
        console.error(`[STREAM-${requestId}] ❌ Convex deploy failed:`, fullErrorLog);
        const isQuotaError = fullErrorLog.includes('DeploymentQuotaReached');
        const isNetworkError = fullErrorLog.includes('fetch failed') || fullErrorLog.includes('ENOTFOUND') || fullErrorLog.includes('ECONNREFUSED') || fullErrorLog.includes('ETIMEDOUT');

        res.write(`data: ${JSON.stringify({
          type: 'convex_error',
          message: isQuotaError
            ? 'Your Convex project limit of 40 has been reached. Please check your Convex account to delete unused projects or upgrade your plan.'
            : isNetworkError
              ? 'Convex API connection error. The server could not connect to Convex API. Please verify the network and try again.'
              : 'Convex backend deploy failed — app will work without backend',
          details: fullErrorLog.trim(),
          requestId
        })}\n\n`);

        if (isQuotaError || isNetworkError) {
          throw new Error(isQuotaError
            ? 'Your Convex project quota of 40 has been reached. Please check your Convex account to delete unused projects or upgrade your plan.'
            : 'Convex API connection error (fetch failed). The server failed to reachapi.convex.dev. Please check your internet connection and try again.'
          );
        }
        // Don't throw for other errors — let the app still start without backend
      }
    }

    const convexApiPreflight = await e2bparse.ensureConvexGeneratedApi({ requestId, convexEnabled });
    if (!convexApiPreflight.ok) {
      console.warn(`[STREAM-${requestId}] Convex generated API preflight failed:`, convexApiPreflight.message);
      res.write(`data: ${JSON.stringify({
        type: 'build_error',
        message: convexApiPreflight.message,
        requestId
      })}\n\n`);
      throw new Error(convexApiPreflight.message);
    }

    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Starting your app...', requestId })}\n\n`);

    // Inject runtime error reporter & React ErrorBoundary into the app
    await injectErrorReporter(e2bparse, `[STREAM-${requestId}]`);

    // Start Expo
    const thexpourl = await e2bparse.startExpoAndGetUrl();

    console.log(`[STREAM-${requestId}] Expo URL received: ${thexpourl}`);

    // Check for build/bundling errors AFTER Expo URL is ready
    let errorDetails = '';
    let healAttempted = false;
    let healingDetails = '';

    try {
      errorDetails = await collectBuildDiagnostics(e2bparse);
    } catch (checkErr) {
      console.warn(`[STREAM-${requestId}] Error checking build:`, checkErr.message);
    }

    if (errorDetails) {
      console.log(`[STREAM-${requestId}] ⚠️ Build errors found! Starting self-healing...`);
      healAttempted = true;

      const sanitizedError = errorDetails
        .replace(/\/home\/user\//g, '')
        .substring(0, 1500);

      // Emit self_healing_start event to display compile logs in client
      res.write(`data: ${JSON.stringify({
        type: 'self_healing_start',
        errorDetails: sanitizedError,
        message: '⚠️ Detected compilation error. Automatically healing with AI...',
        requestId
      })}\n\n`);

      try {
        const files = await getSandboxFiles(e2bparse);
        const currentFilesText = buildProjectContext(files, errorDetails);

        // CRITICAL: Reset the parser buffer before self-healing.
        const discardedBuffer = e2bparse.resetParserBuffer();
        if (discardedBuffer) {
          console.log(`[STREAM-${requestId}] 🧹 Cleared ${discardedBuffer.length} chars of incomplete parser buffer before healing`);
        }
        // Also clear build errors so we get a clean slate for post-heal check
        e2bparse.clearBuildErrors();

        // Reuse the main systemContent and append self-healing specific instructions
        const healingSystemContent = systemContent + `

## SYSTEM AUTO-REPAIR MODE
The application just generated has compilation/TypeScript errors.
Your task is to fix these errors. You will receive the exact error details and the current state of files.
Analyze the errors, locate the root cause, and output the corrected file(s) using the <sagawalkArtifact type="file" filePath="..."> tags.
You MUST follow all the design, package, and coding guidelines from the main prompt.
Only modify the files that have errors or are necessary to resolve the issue. Keep other files unchanged.

CRITICAL RULES:
1. Start your response directly with the first <sagawalkArtifact> tag. Do not output any introductory text. However, AFTER all <sagawalkArtifact> tags have closed, you MUST write a brief, friendly summary (2-3 sentences) explaining what errors you fixed and how you resolved them.
2. Every modification to a file MUST be wrapped in a full <sagawalkArtifact type="file" filePath="...">...</sagawalkArtifact> tag.
3. Keep the artifact output clean and complete. Do not truncate the content inside the artifact tags.`;

        // Build the contents array by appending the faulty model response and the error feedback
        const healingMessages = [
          { role: 'system', content: healingSystemContent },
          ...chatMessages.slice(1), // skip old system message
          {
            role: 'assistant',
            content: 'The generated app files are represented by the current project state in the next message.'
          },
          {
            role: 'user',
            content: `## COMPILATION/TYPESCRIPT ERRORS DETECTED
The following errors were encountered when compiling the app:
\`\`\`
${errorDetails}
\`\`\`

## CURRENT PROJECT STATE
${currentFilesText}

## INSTRUCTIONS
Analyze the errors above, determine which files need correction, and output the corrected file(s) using <sagawalkArtifact type="file" filePath="..."> tags.
Only modify files that require correction. Keep other files unchanged.
Start your response directly with the first <sagawalkArtifact> tag. Do not write any intro text.
AFTER the last artifact is closed, write a brief, friendly summary explaining what was fixed and why.`
          }
        ];

        res.write(`data: ${JSON.stringify({
          type: 'self_healing_progress',
          message: 'Self-healing: Analyzing project context and generating fix...',
          requestId
        })}\n\n`);

        const healingMessageProcessor = new MessageProcessor();
        healingMessageProcessor.on('introText', (text) => {
          res.write(`data: ${JSON.stringify({ type: 'intro', content: text, requestId })}\n\n`);
        });
        healingMessageProcessor.on('conclusionText', (text) => {
          res.write(`data: ${JSON.stringify({ type: 'conclusion', content: text.trim(), requestId })}\n\n`);
        });

        const healingStream = await openrouterClient.chat.completions.create({
          model: aiModel,
          messages: healingMessages,
          stream: true,
          max_tokens: 30000,
          temperature: 0.2
        });

        let healingResponseText = '';
        for await (const chunk of healingStream) {
          const content = chunk.choices[0]?.delta?.content || '';
          if (content) {
            healingResponseText += content;
            healingMessageProcessor.processChunk(content);
            await e2bparse.processChunk(content);
          }
        }
        healingMessageProcessor.finalize();

        console.log(`[STREAM-${requestId}] Self-healing AI response received.`);

        if (!healingResponseText.includes('<sagawalkArtifact')) {
          throw new Error('Repair model returned no artifacts');
        }
        healingDetails = extractHealingDetails(healingResponseText);

        // Persist repair artifacts so recreation and future follow-ups retain the fixed files.
        modelResponse += `\n\n${healingResponseText}`;
        const cleanAssistantContent = stripXmlArtifacts(modelResponse);
        newHistory = [...history, { role: "user", content: prompt }, { role: "assistant", content: cleanAssistantContent }];
        chatHistories.set(conversationId, newHistory);

        // Recheck for errors
        console.log(`[STREAM-${requestId}] 🔍 Rechecking build status after self-healing...`);
        res.write(`data: ${JSON.stringify({
          type: 'self_healing_progress',
          message: 'Self-healing: Applying code fixes and verifying build...',
          requestId
        })}\n\n`);

        const postHealErrorDetails = await collectBuildDiagnostics(e2bparse, { clearBundleErrors: true });

        if (!postHealErrorDetails) {
          console.log(`[STREAM-${requestId}] ✅ Self-healing successful! App compiles perfectly now.`);
          res.write(`data: ${JSON.stringify({
            type: 'self_healing_success',
            message: '✅ Compilation error successfully fixed!',
            healingDetails: healingDetails || 'Applied targeted compilation fixes',
            requestId
          })}\n\n`);
          errorDetails = '';

          // Re-deploy Convex backend if enabled — the healed files need to be pushed
          if (convexEnabled) {
            try {
              res.write(`data: ${JSON.stringify({ type: 'convex_deploying', message: 'Re-deploying healed Convex backend...', requestId })}\n\n`);
              console.log(`[STREAM-${requestId}] 🔥 Re-deploying Convex after self-healing...`);

              const convexProjectData = await convexService.setupProjectForApp(userId, 'healed', conversationId);
              convexDeployResult = await e2bparse.deployConvexBackend(
                convexProjectData.deployKey,
                convexProjectData.convexUrl,
                true // isUpdate — project already exists
              );

              if (convexDeployResult.success) {
                res.write(`data: ${JSON.stringify({
                  type: 'convex_deployed',
                  message: 'Convex backend re-deployed successfully after fix! ✅',
                  convexUrl: convexProjectData.convexUrl,
                  requestId
                })}\n\n`);
                console.log(`[STREAM-${requestId}] ✅ Convex re-deployed after healing in ${convexDeployResult.duration}ms`);
              } else {
                console.warn(`[STREAM-${requestId}] ⚠️ Convex re-deploy had warnings after healing`);
              }
            } catch (redeployErr) {
              console.error(`[STREAM-${requestId}] ❌ Convex re-deploy after healing failed:`, redeployErr.message);
              // Don't fail — the app might still work on the frontend
            }
          }
        } else {
          console.warn(`[STREAM-${requestId}] ❌ Self-healing attempt did not resolve all errors.`);
          errorDetails = postHealErrorDetails;

          const postHealSanitizedError = postHealErrorDetails
            .replace(/\/home\/user\//g, '')
            .substring(0, 1500);

          res.write(`data: ${JSON.stringify({
            type: 'self_healing_failure',
            message: '❌ Self-healing attempt did not resolve all errors.',
            errorDetails: postHealSanitizedError,
            requestId
          })}\n\n`);
        }
      } catch (healingError) {
        console.error(`[STREAM-${requestId}] ❌ Error during self-healing:`, healingError.message);
        res.write(`data: ${JSON.stringify({
          type: 'self_healing_failure',
          message: '❌ Self-healing engine encountered an internal error.',
          errorDetails: healingError.message,
          requestId
        })}\n\n`);
      }
    }

    if (errorDetails) {
      console.log(`[STREAM-${requestId}] ⚠️ Sending remaining build error to client`);
      const sanitizedError = errorDetails
        .replace(/\/home\/user\//g, '')
        .substring(0, 1500);
      res.write(`data: ${JSON.stringify({
        type: 'build_error',
        message: sanitizedError,
        requestId
      })}\n\n`);
    }

    let completionMessage = 'Your app is ready! 🎉';
    if (convexDeployResult?.success) {
      completionMessage = 'Your app with Convex backend is ready! 🎉🔥';
    }
    if (healAttempted && !errorDetails) {
      completionMessage += ` (Auto-healed: ${healingDetails})`;
    }

    // Send the small completion event first so the UI can unblock immediately.
    // The raw artifact response can be large, so it is streamed separately below.
    res.write(`data: ${JSON.stringify({
      type: 'complete',
      expoUrl: thexpourl,
      requestId,
      message: completionMessage,
      appSummary: {
        files: generatedArtifacts.file,
        folders: generatedArtifacts.folder,
        commands: generatedArtifacts.shell,
        convexFiles: generatedArtifacts.convexFile,
        prompt
      },
      convexUrl: convexDeployResult?.convexUrl || null
    })}\n\n`);

    const rawResponseChunkSize = 50000;
    for (let i = 0; i < modelResponse.length; i += rawResponseChunkSize) {
      res.write(`data: ${JSON.stringify({
        type: 'raw_response_chunk',
        requestId,
        content: modelResponse.slice(i, i + rawResponseChunkSize)
      })}\n\n`);
    }
    res.write(`data: ${JSON.stringify({ type: 'raw_response_complete', requestId })}\n\n`);

    // Store the sandbox instance for later file access
    activeSandboxes.set(conversationId, e2bparse);
    activeSandboxOwners.set(conversationId, userId); // Track ownership for temp_ IDs

    const totalDuration = Date.now() - startTime;
    console.log(`[STREAM-${requestId}] Request completed successfully in ${totalDuration}ms`);

    // Increment usage counters after successful generation
    try {
      const isNewApp = !conversationId || conversationId.startsWith('temp_');
      await paymentService.incrementUsage(userId, isNewApp);
    } catch (usageErr) {
      console.error(`[STREAM-${requestId}] Failed to increment usage:`, usageErr.message);
    }

  } catch (error) {
    console.error(`[STREAM-${requestId}] Error in streaming endpoint:`, error);

    res.write(`data: ${JSON.stringify({ type: 'error', message: 'Sorry, there was an error generating your app. Please try again.', details: error.message, requestId })}\n\n`);

    // Cleanup E2B sandbox on error
    if (e2bparse && e2bparse.sandbox) {
      try {
        await e2bparse.stopSandbox();
      } catch (cleanupError) {
        console.error(`[STREAM-${requestId}] Error during cleanup:`, cleanupError);
      }
    }
  }

  res.end();
})




// Endpoint to recreate app from stored conversation
app.post('/api/recreate-app/:conversationId', authhandler, async (req, res) => {
  const { conversationId } = req.params;
  const userId = req.user.uid;
  const requestId = `recreate_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();

  console.log(`[RECREATE-${requestId}] Starting app recreation for conversation: ${conversationId}`);

  // Set up Server-Sent Events for real-time updates
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || 'http://localhost:3000',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });
  res.flushHeaders();

  let e2bparse = null;

  try {
    // Rate limiting — dual-key (user + IP): recreating an app spins up a full E2B sandbox
    const recreateIp = getClientIp(req);
    const recreateRateCheck = recreateAppRateLimiter.checkLimitDual(userId, recreateIp);
    if (!recreateRateCheck.allowed) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: `Rate limit exceeded. You can recreate apps up to 3 times per 10 minutes. Please wait ${recreateRateCheck.resetIn} seconds.`, requestId })}\n\n`);
      res.end();
      return;
    }

    // Check if user owns the conversation
    const ownsConversation = await firestoreUtils.verifyConversationOwnership(conversationId, userId);
    if (!ownsConversation) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Unauthorized: You do not own this conversation', requestId })}\n\n`);
      res.end();
      return;
    }

    // Check for cached recreation first
    const cachedRecreation = await appRecreationService.getCachedRecreation(conversationId);
    if (cachedRecreation) {
      console.log(`[RECREATE-${requestId}] Using cached recreation`);
      res.write(`data: ${JSON.stringify({
        type: 'complete',
        expoUrl: cachedRecreation.currentSandbox.expoUrl,
        requestId,
        message: 'App recreated from cache! 🚀',
        fromCache: true
      })}\n\n`);
      res.end();
      return;
    }

    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Loading conversation history...', requestId })}\n\n`);

    // Get conversation and AI responses for recreation
    const recreationData = await appRecreationService.recreateAppFromConversation(conversationId, userId);

    console.log(`[RECREATE-${requestId}] Processing ${recreationData.totalResponses} AI responses`);
    res.write(`data: ${JSON.stringify({ type: 'status', message: `Processing ${recreationData.totalResponses} messages...`, requestId })}\n\n`);

    // Initialize E2B Manager for recreation
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Setting up development environment...', requestId })}\n\n`);

    e2bparse = new E2BManager();
    await e2bparse.startSandbox();

    // Set up message processor for text/XML separation
    const messageProcessor = new MessageProcessor();

    // Listen for processing events
    e2bparse.parser.on('processing', ({ type, message, filePath, command }) => {
      res.write(`data: ${JSON.stringify({ type: 'processing', message, processingType: type, filePath, command, requestId })}\n\n`);
    });

    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Recreating app from conversation...', requestId })}\n\n`);

    // Process all messages to recreate the app and populate history
    const history = [];
    for (const msg of recreationData.messages) {
      if (msg.role === 'user') {
        history.push({ role: "user", content: msg.content });
      } else if (msg.role === 'assistant') {
        history.push({ role: "assistant", content: msg.content });
        // Use rawResponse (full AI output with XML) for file parsing
        // Fall back to content if rawResponse isn't available (older conversations)
        const responseToProcess = msg.rawResponse || msg.content;
        if (responseToProcess) {
          await e2bparse.processChunk(responseToProcess);
        }
      }
    }
    chatHistories.set(conversationId, history);

    // Deploy Convex backend if project data exists
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Setting up backend...', requestId })}\n\n`);
    try {
      const convexProject = await convexService.setupProjectForApp(userId, 'recreated-app', conversationId);
      if (convexProject && convexProject.deployKey) {
        console.log(`[RECREATE-${requestId}] Deploying Convex backend (isUpdate: ${convexProject.isUpdate})...`);
        await e2bparse.deployConvexBackend(
          convexProject.deployKey,
          convexProject.convexUrl,
          convexProject.isUpdate
        );
        console.log(`[RECREATE-${requestId}] Convex backend deployed`);
      }
    } catch (convexErr) {
      console.warn(`[RECREATE-${requestId}] Convex deploy failed/skipped:`, convexErr.message);
      if (convexErr.message.includes('DeploymentQuotaReached')) {
        throw new Error('Your Convex project quota of 40 has been reached. Please check your Convex account to delete unused projects or upgrade your plan.');
      }
      if (convexErr.message.includes('fetch failed') || convexErr.message.includes('ENOTFOUND') || convexErr.message.includes('ECONNREFUSED') || convexErr.message.includes('ETIMEDOUT')) {
        throw new Error('Convex API connection error (fetch failed). The server failed to reach api.convex.dev. Please check your internet connection and try again.');
      }
    }

    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Starting your app...', requestId })}\n\n`);

    // Inject runtime error reporter & React ErrorBoundary (same as stream-prompt handler)
    await injectErrorReporter(e2bparse, `[RECREATE-${requestId}]`);

    // Start Expo
    const thexpourl = await e2bparse.startExpoAndGetUrl();

    console.log(`[RECREATE-${requestId}] Expo URL received: ${thexpourl}`);

    // Check for build/bundling errors after Expo starts
    try {
      const bundleErrorText = await e2bparse.checkForBundleErrors();
      if (bundleErrorText) {
        console.log(`[RECREATE-${requestId}] ⚠️ Bundle error detected, sending to client`);
        const sanitizedError = bundleErrorText
          .replace(/\/home\/user\//g, '')
          .substring(0, 1500);
        res.write(`data: ${JSON.stringify({
          type: 'build_error',
          message: sanitizedError,
          requestId
        })}\n\n`);
      }
    } catch (bundleCheckErr) {
      console.warn(`[RECREATE-${requestId}] Could not check for bundle errors:`, bundleCheckErr.message);
    }

    // Store recreation result in cache
    await appRecreationService.storeRecreationResult(conversationId, {
      userId,
      expoUrl: thexpourl,
      requestId,
      totalResponses: recreationData.totalResponses,
      buildTime: Date.now() - startTime
    });

    // Store the sandbox instance for later file access
    activeSandboxes.set(conversationId, e2bparse);
    activeSandboxOwners.set(conversationId, userId); // Track ownership for temp_ IDs

    const totalDuration = Date.now() - startTime;
    console.log(`[RECREATE-${requestId}] App recreation completed successfully in ${totalDuration}ms`);

    // Send completion
    res.write(`data: ${JSON.stringify({
      type: 'complete',
      expoUrl: thexpourl,
      requestId,
      message: `App recreated successfully! 🎉 (${Math.round(totalDuration / 1000)}s)`
    })}\n\n`);

  } catch (error) {
    console.error(`[RECREATE-${requestId}] Error in app recreation:`, error);

    res.write(`data: ${JSON.stringify({
      type: 'error',
      message: 'Sorry, there was an error recreating your app. Please try again.',
      details: error.message,
      requestId
    })}\n\n`);

    // Cleanup E2B sandbox on error
    if (e2bparse && e2bparse.sandbox) {
      try {
        await e2bparse.stopSandbox();
      } catch (cleanupError) {
        console.error(`[RECREATE-${requestId}] Error during cleanup:`, cleanupError);
      }
    }
  }

  res.end();
});

// Endpoint to get user's conversations5
app.get('/api/conversations', authhandler, async (req, res) => {
  console.log('📄 [API] Getting conversations for user:', req.user.uid);
  try {
    const userId = req.user.uid;
    const db = admin.firestore();

    // Use simpler query without orderBy to avoid composite index requirement
    console.log('📄 [API] Querying conversations collection...');
    const conversationsQuery = await db.collection('conversations')
      .where('userId', '==', userId)
      .get();

    console.log('📄 [API] Query returned', conversationsQuery.size, 'conversations');

    const conversations = [];
    conversationsQuery.forEach((doc) => {
      const data = doc.data();
      conversations.push({ id: doc.id, ...data });
      console.log('📄 [API] Found conversation:', {
        id: doc.id,
        title: data.title,
        createdAt: data.createdAt?.toDate?.(),
        messageCount: data.messageCount,
        hasGeneratedApp: data.hasGeneratedApp
      });
    });

    // Sort on the server side after fetching to avoid index requirements
    conversations.sort((a, b) => {
      const aTime = a.updatedAt?.toDate?.() || a.updatedAt || 0;
      const bTime = b.updatedAt?.toDate?.() || b.updatedAt || 0;
      return bTime - aTime;
    });

    // Limit to 20 most recent
    const limitedConversations = conversations.slice(0, 20);

    console.log('📄 [API] Returning', limitedConversations.length, 'conversations to client');
    res.json({ conversations: limitedConversations });
  } catch (error) {
    console.error('❌ [API] Error getting conversations:', error);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
});

// Endpoint to get conversations with generated apps
app.get('/api/conversations/with-apps', authhandler, async (req, res) => {
  try {
    const userId = req.user.uid;
    const db = admin.firestore();

    // Use simpler query and filter client-side to avoid composite index requirement
    const conversationsQuery = await db.collection('conversations')
      .where('userId', '==', userId)
      .get();

    const allConversations = [];
    conversationsQuery.forEach((doc) => {
      const data = doc.data();
      allConversations.push({ id: doc.id, ...data });
    });

    // Filter for conversations with apps client-side
    const conversationsWithApps = allConversations.filter(conv => conv.hasGeneratedApp === true);

    // Sort by updatedAt descending
    conversationsWithApps.sort((a, b) => {
      const aTime = a.updatedAt?.toDate?.() || a.updatedAt || 0;
      const bTime = b.updatedAt?.toDate?.() || b.updatedAt || 0;
      return bTime - aTime;
    });

    res.json({ conversations: conversationsWithApps });
  } catch (error) {
    console.error('Error getting conversations with apps:', error);
    res.status(500).json({ error: 'Failed to get conversations with apps' });
  }
});

// Endpoint to get messages from a conversation
app.get('/api/conversations/:conversationId/messages', authhandler, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.uid;
    const db = admin.firestore();

    // Verify ownership
    const conversationDoc = await db.collection('conversations').doc(conversationId).get();
    if (!conversationDoc.exists || conversationDoc.data().userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const messagesQuery = await db.collection('conversations')
      .doc(conversationId)
      .collection('messages')
      .orderBy('timestamp', 'asc')
      .get();

    const messages = [];
    messagesQuery.forEach((doc) => {
      const data = doc.data();
      // Explicitly select fields — rawResponse is intentionally excluded to prevent leakage
      messages.push({
        id: doc.id,
        role: data.role,
        content: data.content,
        introText: data.introText || '',
        conclusionText: data.conclusionText || '',
        processingSteps: data.processingSteps || [],
        timestamp: data.timestamp,
        appGenerated: data.appGenerated || null,
        metadata: data.metadata || null,
      });
    });

    res.json({ messages });
  } catch (error) {
    console.error('Error getting conversation messages:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

// Route for components — auth required on all component and project routes
app.use('/api/components', authhandler, componentRoutes);
app.use('/api/projects', authhandler, projectRoutes);

// Payment routes (auth required for most endpoints)
// GET /api/payment/plans and /api/payment/key are public
// Webhook is registered separately above (raw body)
// All other payment routes require authentication
app.use('/api/payment', (req, res, next) => {
  // Allow public endpoints without auth
  const publicPaths = ['/plans', '/key'];
  if (publicPaths.includes(req.path)) {
    return next();
  }
  // Webhook is handled before this middleware block with express.raw()
  if (req.path === '/webhook') {
    return res.status(404).json({ error: 'Not found' }); // Should never reach here
  }
  // All other payment routes need auth
  authhandler(req, res, next);
}, paymentRoutes);

// ================================
// SERVER STARTUP
// ================================
app.listen(5000, async () => {
  console.log('🚀 Server is running at localhost:5000');

  // Auto-create Razorpay plans if they don't exist
  try {
    await ensurePlansExist();
    console.log('[Payment] ✅ Razorpay plans verified/created');
  } catch (err) {
    console.error('[Payment] ⚠️ Failed to ensure Razorpay plans exist:', err.message);
    // Non-fatal — server continues, plans will be created on first subscription attempt
  }
});
