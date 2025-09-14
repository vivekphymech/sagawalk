const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const AIContextManager = require('../context/AIContextManager');
const ContextAwareMessageProcessor = require('../context/ContextAwareMessageProcessor');
const ContextAwareE2BManager = require('../context/ContextAwareE2BManager');

const router = express.Router();

// Initialize context manager (this should be singleton in production)
const contextManager = new AIContextManager();

// Store active sessions
const activeSessions = new Map(); // sessionId -> { e2bManager, lastActivity }

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyAbWJy4HVApIaa31QLdy4d2VgG4B_svDUY");

// Middleware to validate session
const validateSession = async (req, res, next) => {
    const { sessionId } = req.params;
    
    if (!sessionId) {
        return res.status(400).json({ error: 'Session ID is required' });
    }
    
    req.sessionId = sessionId;
    next();
};

// Create or resume a conversation session
router.post('/session/:sessionId/start', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { projectInfo, userPreferences } = req.body;
        
        console.log(`[ContextAPI] Starting/resuming session: ${sessionId}`);
        
        // Create or get existing context
        const context = await contextManager.getOrCreateContext(sessionId, {
            projectInfo,
            userPreferences
        });
        
        // Initialize or resume E2B manager for this session
        if (!activeSessions.has(sessionId)) {
            const e2bManager = new ContextAwareE2BManager(contextManager, sessionId);
            await e2bManager.startSandbox();
            
            // If resuming a session with existing context, restore files
            if (context.currentCodeState.size > 0) {
                console.log(`[ContextAPI] Restoring ${context.currentCodeState.size} files to sandbox...`);
                await e2bManager.restoreCodeState();
            }
            
            activeSessions.set(sessionId, {
                e2bManager,
                lastActivity: Date.now()
            });
            
            console.log(`[ContextAPI] New E2B session created for ${sessionId}`);
        } else {
            activeSessions.get(sessionId).lastActivity = Date.now();
            console.log(`[ContextAPI] Resumed existing session ${sessionId}`);
        }
        
        const stats = contextManager.getContextStats(sessionId);
        
        res.json({
            success: true,
            sessionId,
            isNewSession: !stats || stats.messageCount === 0,
            context: stats,
            message: stats && stats.messageCount > 0 
                ? 'Session resumed with existing context' 
                : 'New session created'
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error starting session ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to start session', 
            details: error.message 
        });
    }
});

// Continue conversation with context
router.post('/session/:sessionId/chat', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { message, includeFullContext = true } = req.body;
        
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        console.log(`[ContextAPI] Processing chat message for session ${sessionId}`);
        
        // Store user message in context
        await contextManager.addConversationMessage(sessionId, {
            role: 'user',
            content: message
        });
        
        // Get or create the E2B manager for this session
        let sessionData = activeSessions.get(sessionId);
        if (!sessionData) {
            console.log(`[ContextAPI] No active session found, creating new E2B manager for ${sessionId}`);
            
            // Create new E2B manager and restore previous state
            const e2bManager = new ContextAwareE2BManager(contextManager, sessionId);
            await e2bManager.startSandbox();
            
            // Restore code state from context if it exists
            const context = contextManager.getContext(sessionId);
            if (context && context.currentCodeState.size > 0) {
                console.log(`[ContextAPI] Restoring ${context.currentCodeState.size} files to new sandbox...`);
                await e2bManager.restoreCodeState();
            }
            
            sessionData = {
                e2bManager,
                lastActivity: Date.now()
            };
            activeSessions.set(sessionId, sessionData);
        }
        
        const { e2bManager } = sessionData;
        sessionData.lastActivity = Date.now();
        
        // Build context-aware prompt
        const contextPrompt = await contextManager.buildContextPrompt(
            sessionId, 
            message,
            {
                historyLimit: includeFullContext ? 20 : 5,
                executionLimit: includeFullContext ? 10 : 3
            }
        );
        
        // Initialize AI model with system instruction
        const model = genAI.getGenerativeModel({ 
            model: 'gemini-2.5-flash',
            systemInstruction: `You are an AI app builder assistant with full context awareness. 
            You have access to the complete conversation history, current code state, and execution results.
            When making changes, always consider the existing code and any previous errors.
            Use the sagawalkArtifact XML tags to create or modify files as needed.`
        });
        
        // Set up context-aware message processor
        const messageProcessor = new ContextAwareMessageProcessor(
            contextManager, 
            sessionId,
            {
                captureAll: true,
                storeCodeChanges: true,
                storeExecutions: true
            }
        );
        
        // Generate response with context
        const response = await model.generateContentStream({
            contents: [{ role: "user", parts: [{ text: contextPrompt }] }],
            generationConfig: {
                maxOutputTokens: 8000,
                temperature: 0.1,
            },
        });
        
        console.log(`[ContextAPI] AI response generated, processing chunks...`);
        
        // Process the response
        const stream = response.stream;
        let fullResponse = '';
        
        for await (const chunk of stream) {
            const chunkText = chunk.text();
            fullResponse += chunkText;
            
            // Process chunk through context-aware processor
            await messageProcessor.processChunk(chunkText);
            
            // Also process through E2B for file operations
            await e2bManager.processChunk(chunkText);
        }
        
        // Finalize processing
        await messageProcessor.finalize();
        
        // Get updated context stats
        const contextStats = contextManager.getContextStats(sessionId);
        
        res.json({
            success: true,
            response: fullResponse,
            sessionId,
            contextStats,
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error in chat for session ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to process chat message', 
            details: error.message 
        });
    }
});

// Get session context and status
router.get('/session/:sessionId/status', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        
        const sessionData = activeSessions.get(sessionId);
        const contextStats = contextManager.getContextStats(sessionId);
        
        if (!contextStats) {
            return res.status(404).json({ error: 'Session not found' });
        }
        
        let sandboxStatus = null;
        if (sessionData && sessionData.e2bManager) {
            sandboxStatus = await sessionData.e2bManager.getContextStatus();
        }
        
        res.json({
            sessionId,
            context: contextStats,
            sandbox: sandboxStatus,
            isActive: !!sessionData,
            lastActivity: sessionData?.lastActivity || null
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error getting session status ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to get session status', 
            details: error.message 
        });
    }
});

// Get current code state
router.get('/session/:sessionId/code', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        
        const context = contextManager.getContext(sessionId);
        if (!context) {
            return res.status(404).json({ error: 'Session not found' });
        }
        
        const codeState = {};
        for (const [filePath, fileData] of context.currentCodeState) {
            codeState[filePath] = {
                content: fileData.content,
                lastModified: fileData.lastModified,
                operation: fileData.operation,
                size: fileData.size
            };
        }
        
        res.json({
            sessionId,
            codeState,
            fileCount: context.currentCodeState.size,
            lastUpdated: context.lastUpdated
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error getting code state for ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to get code state', 
            details: error.message 
        });
    }
});

// Get conversation history
router.get('/session/:sessionId/history', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { limit = 20 } = req.query;
        
        const context = contextManager.getContext(sessionId);
        if (!context) {
            return res.status(404).json({ error: 'Session not found' });
        }
        
        const history = context.conversationHistory.slice(-parseInt(limit));
        
        res.json({
            sessionId,
            history,
            totalMessages: context.conversationHistory.length
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error getting history for ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to get conversation history', 
            details: error.message 
        });
    }
});

// Get execution history
router.get('/session/:sessionId/executions', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { limit = 10, type } = req.query;
        
        const context = contextManager.getContext(sessionId);
        if (!context) {
            return res.status(404).json({ error: 'Session not found' });
        }
        
        let executions = context.executionHistory;
        
        // Filter by type if specified
        if (type) {
            executions = executions.filter(exec => exec.type === type);
        }
        
        // Get recent executions
        executions = executions.slice(-parseInt(limit));
        
        res.json({
            sessionId,
            executions,
            totalExecutions: context.executionHistory.length
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error getting executions for ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to get execution history', 
            details: error.message 
        });
    }
});

// Synchronize project state
router.post('/session/:sessionId/sync', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        
        const sessionData = activeSessions.get(sessionId);
        if (!sessionData) {
            return res.status(404).json({ 
                error: 'Session not found. Please start a session first.' 
            });
        }
        
        await sessionData.e2bManager.synchronizeProjectState();
        
        const contextStats = contextManager.getContextStats(sessionId);
        
        res.json({
            success: true,
            message: 'Project state synchronized',
            contextStats
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error synchronizing ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to synchronize project state', 
            details: error.message 
        });
    }
});

// Close session and cleanup
router.delete('/session/:sessionId', validateSession, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { deleteContext = false } = req.body;
        
        // Cleanup E2B session
        const sessionData = activeSessions.get(sessionId);
        if (sessionData && sessionData.e2bManager) {
            await sessionData.e2bManager.stopSandbox();
        }
        activeSessions.delete(sessionId);
        
        // Optionally delete context
        if (deleteContext) {
            await contextManager.deleteContext(sessionId);
        }
        
        res.json({
            success: true,
            message: deleteContext 
                ? 'Session closed and context deleted' 
                : 'Session closed, context preserved'
        });
        
    } catch (error) {
        console.error(`[ContextAPI] Error closing session ${req.sessionId}:`, error);
        res.status(500).json({ 
            error: 'Failed to close session', 
            details: error.message 
        });
    }
});

// List all available sessions
router.get('/sessions', async (req, res) => {
    try {
        const sessions = await contextManager.listContexts();
        const activeSessions = Array.from(activeSessions.keys());
        
        const sessionDetails = await Promise.all(
            sessions.map(async sessionId => {
                const stats = contextManager.getContextStats(sessionId);
                return {
                    sessionId,
                    isActive: activeSessions.includes(sessionId),
                    ...stats
                };
            })
        );
        
        res.json({
            sessions: sessionDetails,
            totalSessions: sessions.length,
            activeSessions: activeSessions.length
        });
        
    } catch (error) {
        console.error('[ContextAPI] Error listing sessions:', error);
        res.status(500).json({ 
            error: 'Failed to list sessions', 
            details: error.message 
        });
    }
});

module.exports = router;
