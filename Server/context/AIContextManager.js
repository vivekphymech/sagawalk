const fs = require('fs').promises;
const path = require('path');
const EventEmitter = require('events');

class AIContextManager extends EventEmitter {
    constructor(options = {}) {
        super();
        this.contexts = new Map(); // sessionId -> context
        this.config = {
            maxHistoryLength: options.maxHistoryLength || 50,
            maxCodeSnapshots: options.maxCodeSnapshots || 10,
            contextDir: options.contextDir || path.join(__dirname, '../data/contexts'),
            autoSave: options.autoSave !== false,
            compressionEnabled: options.compressionEnabled || false,
            ...options
        };
        
        this.initializeContextDir();
    }

    async initializeContextDir() {
        try {
            await fs.mkdir(this.config.contextDir, { recursive: true });
            console.log(`[Context] Context directory initialized: ${this.config.contextDir}`);
        } catch (error) {
            console.error('[Context] Failed to initialize context directory:', error);
        }
    }

    /**
     * Creates a new conversation context
     */
    async createContext(sessionId, initialData = {}) {
        const context = {
            sessionId,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString(),
            conversationHistory: [],
            codeSnapshots: [],
            executionHistory: [],
            currentCodeState: new Map(), // filePath -> content
            metadata: {
                totalTokensUsed: 0,
                apiCalls: 0,
                errorsEncountered: 0,
                successfulExecutions: 0,
                ...initialData.metadata
            },
            userPreferences: initialData.userPreferences || {},
            projectInfo: initialData.projectInfo || {}
        };

        this.contexts.set(sessionId, context);
        
        if (this.config.autoSave) {
            await this.saveContext(sessionId);
        }

        this.emit('contextCreated', { sessionId, context });
        console.log(`[Context] Created new context for session: ${sessionId}`);
        return context;
    }

    /**
     * Adds a message to the conversation history
     */
    async addConversationMessage(sessionId, message) {
        const context = await this.getOrCreateContext(sessionId);
        
        const messageEntry = {
            timestamp: new Date().toISOString(),
            role: message.role, // 'user' | 'assistant'
            content: message.content,
            tokens: message.tokens || null,
            model: message.model || null,
            metadata: message.metadata || {}
        };

        context.conversationHistory.push(messageEntry);
        
        // Keep history within limits
        if (context.conversationHistory.length > this.config.maxHistoryLength) {
            const removed = context.conversationHistory.splice(0, 
                context.conversationHistory.length - this.config.maxHistoryLength
            );
            console.log(`[Context] Trimmed ${removed.length} old messages from history`);
        }

        context.lastUpdated = new Date().toISOString();
        context.metadata.totalTokensUsed += messageEntry.tokens || 0;

        if (this.config.autoSave) {
            await this.saveContext(sessionId);
        }

        this.emit('messageAdded', { sessionId, message: messageEntry });
        return messageEntry;
    }

    /**
     * Records code execution results
     */
    async addExecutionResult(sessionId, execution) {
        const context = await this.getOrCreateContext(sessionId);
        
        const executionEntry = {
            timestamp: new Date().toISOString(),
            command: execution.command,
            exitCode: execution.exitCode,
            stdout: execution.stdout,
            stderr: execution.stderr,
            duration: execution.duration,
            filePath: execution.filePath || null,
            type: execution.type || 'command', // 'command' | 'build' | 'test' | 'install'
            metadata: execution.metadata || {}
        };

        context.executionHistory.push(executionEntry);
        context.lastUpdated = new Date().toISOString();
        
        // Update success/error counters
        if (execution.exitCode === 0) {
            context.metadata.successfulExecutions++;
        } else {
            context.metadata.errorsEncountered++;
        }

        if (this.config.autoSave) {
            await this.saveContext(sessionId);
        }

        this.emit('executionRecorded', { sessionId, execution: executionEntry });
        return executionEntry;
    }

    /**
     * Updates the current code state
     */
    async updateCodeState(sessionId, filePath, content, operation = 'update') {
        const context = await this.getOrCreateContext(sessionId);
        
        // Store previous state as snapshot if this is a significant change
        if (context.currentCodeState.has(filePath) && operation !== 'read') {
            await this.createCodeSnapshot(sessionId, `Before ${operation} ${filePath}`);
        }

        context.currentCodeState.set(filePath, {
            content,
            lastModified: new Date().toISOString(),
            operation,
            size: content ? content.length : 0
        });

        context.lastUpdated = new Date().toISOString();

        if (this.config.autoSave) {
            await this.saveContext(sessionId);
        }

        this.emit('codeStateUpdated', { sessionId, filePath, operation });
        return context.currentCodeState.get(filePath);
    }

    /**
     * Creates a snapshot of the current code state
     */
    async createCodeSnapshot(sessionId, description = '') {
        const context = await this.getOrCreateContext(sessionId);
        
        const snapshot = {
            timestamp: new Date().toISOString(),
            description,
            codeState: new Map(context.currentCodeState), // Deep copy
            files: Array.from(context.currentCodeState.keys())
        };

        context.codeSnapshots.push(snapshot);
        
        // Keep snapshots within limits
        if (context.codeSnapshots.length > this.config.maxCodeSnapshots) {
            const removed = context.codeSnapshots.splice(0, 
                context.codeSnapshots.length - this.config.maxCodeSnapshots
            );
            console.log(`[Context] Trimmed ${removed.length} old code snapshots`);
        }

        context.lastUpdated = new Date().toISOString();

        if (this.config.autoSave) {
            await this.saveContext(sessionId);
        }

        this.emit('snapshotCreated', { sessionId, snapshot });
        return snapshot;
    }

    /**
     * Gets the conversation context for Gemini API calls
     */
    async getContextForAI(sessionId, options = {}) {
        const context = await this.getOrCreateContext(sessionId);
        
        const {
            includeHistory = true,
            includeCode = true,
            includeExecutions = true,
            historyLimit = 10,
            executionLimit = 5
        } = options;

        const aiContext = {
            sessionId,
            timestamp: new Date().toISOString()
        };

        if (includeHistory) {
            aiContext.conversationHistory = context.conversationHistory
                .slice(-historyLimit)
                .map(msg => ({
                    role: msg.role,
                    parts: [{ text: msg.content }],
                    timestamp: msg.timestamp
                }));
        }

        if (includeCode) {
            aiContext.currentCodeState = {};
            for (const [filePath, fileData] of context.currentCodeState) {
                aiContext.currentCodeState[filePath] = {
                    content: fileData.content,
                    lastModified: fileData.lastModified,
                    operation: fileData.operation
                };
            }
        }

        if (includeExecutions) {
            aiContext.recentExecutions = context.executionHistory
                .slice(-executionLimit)
                .map(exec => ({
                    command: exec.command,
                    exitCode: exec.exitCode,
                    stdout: exec.stdout?.substring(0, 1000) + (exec.stdout?.length > 1000 ? '...' : ''),
                    stderr: exec.stderr?.substring(0, 500) + (exec.stderr?.length > 500 ? '...' : ''),
                    timestamp: exec.timestamp,
                    type: exec.type
                }));
        }

        return aiContext;
    }

    /**
     * Builds a comprehensive context prompt for the AI
     */
    async buildContextPrompt(sessionId, newUserMessage, options = {}) {
        const context = await this.getContextForAI(sessionId, options);
        
        let prompt = "CONTEXT INFORMATION:\n\n";

        // Add conversation history
        if (context.conversationHistory && context.conversationHistory.length > 0) {
            prompt += "=== PREVIOUS CONVERSATION ===\n";
            context.conversationHistory.forEach(msg => {
                prompt += `${msg.role.toUpperCase()}: ${msg.parts[0].text}\n\n`;
            });
        }

        // Add current code state
        if (context.currentCodeState && Object.keys(context.currentCodeState).length > 0) {
            prompt += "=== CURRENT CODE STATE ===\n";
            for (const [filePath, fileData] of Object.entries(context.currentCodeState)) {
                prompt += `File: ${filePath}\n`;
                prompt += `Last Modified: ${fileData.lastModified}\n`;
                prompt += `Operation: ${fileData.operation}\n`;
                prompt += `Content:\n\`\`\`\n${fileData.content}\n\`\`\`\n\n`;
            }
        }

        // Add recent execution results
        if (context.recentExecutions && context.recentExecutions.length > 0) {
            prompt += "=== RECENT EXECUTIONS ===\n";
            context.recentExecutions.forEach(exec => {
                prompt += `Command: ${exec.command}\n`;
                prompt += `Exit Code: ${exec.exitCode}\n`;
                prompt += `Type: ${exec.type}\n`;
                if (exec.stdout) prompt += `STDOUT: ${exec.stdout}\n`;
                if (exec.stderr) prompt += `STDERR: ${exec.stderr}\n`;
                prompt += `Timestamp: ${exec.timestamp}\n\n`;
            });
        }

        prompt += "=== CURRENT USER REQUEST ===\n";
        prompt += newUserMessage + "\n\n";
        prompt += "Please respond with full context awareness of the previous conversation, current code state, and execution history. When making changes, consider the existing code and any errors that have occurred.";

        return prompt;
    }

    /**
     * Gets or creates a context
     */
    async getOrCreateContext(sessionId) {
        if (this.contexts.has(sessionId)) {
            return this.contexts.get(sessionId);
        }

        // Try to load from disk
        const loaded = await this.loadContext(sessionId);
        if (loaded) {
            return loaded;
        }

        // Create new context
        return await this.createContext(sessionId);
    }

    /**
     * Gets a context (without creating if it doesn't exist)
     */
    getContext(sessionId) {
        return this.contexts.get(sessionId);
    }

    /**
     * Saves context to disk
     */
    async saveContext(sessionId) {
        try {
            const context = this.contexts.get(sessionId);
            if (!context) {
                console.warn(`[Context] No context found for session ${sessionId} to save`);
                return false;
            }

            // Convert Map to Object for JSON serialization
            const saveData = {
                ...context,
                currentCodeState: Object.fromEntries(context.currentCodeState),
                codeSnapshots: context.codeSnapshots.map(snapshot => ({
                    ...snapshot,
                    codeState: Object.fromEntries(snapshot.codeState)
                }))
            };

            const filePath = path.join(this.config.contextDir, `${sessionId}.json`);
            await fs.writeFile(filePath, JSON.stringify(saveData, null, 2));
            
            console.log(`[Context] Saved context for session: ${sessionId}`);
            return true;
        } catch (error) {
            console.error(`[Context] Failed to save context for session ${sessionId}:`, error);
            return false;
        }
    }

    /**
     * Loads context from disk
     */
    async loadContext(sessionId) {
        try {
            const filePath = path.join(this.config.contextDir, `${sessionId}.json`);
            const data = await fs.readFile(filePath, 'utf-8');
            const contextData = JSON.parse(data);
            
            // Convert Object back to Map
            const context = {
                ...contextData,
                currentCodeState: new Map(Object.entries(contextData.currentCodeState || {})),
                codeSnapshots: (contextData.codeSnapshots || []).map(snapshot => ({
                    ...snapshot,
                    codeState: new Map(Object.entries(snapshot.codeState || {}))
                }))
            };

            this.contexts.set(sessionId, context);
            console.log(`[Context] Loaded context for session: ${sessionId}`);
            return context;
        } catch (error) {
            if (error.code !== 'ENOENT') {
                console.error(`[Context] Failed to load context for session ${sessionId}:`, error);
            }
            return null;
        }
    }

    /**
     * Lists all available contexts
     */
    async listContexts() {
        const contexts = Array.from(this.contexts.keys());
        
        // Also check disk for saved contexts
        try {
            const files = await fs.readdir(this.config.contextDir);
            const diskContexts = files
                .filter(file => file.endsWith('.json'))
                .map(file => file.replace('.json', ''));
            
            return [...new Set([...contexts, ...diskContexts])];
        } catch (error) {
            console.error('[Context] Failed to list disk contexts:', error);
            return contexts;
        }
    }

    /**
     * Deletes a context
     */
    async deleteContext(sessionId) {
        try {
            // Remove from memory
            this.contexts.delete(sessionId);
            
            // Remove from disk
            const filePath = path.join(this.config.contextDir, `${sessionId}.json`);
            await fs.unlink(filePath);
            
            console.log(`[Context] Deleted context for session: ${sessionId}`);
            this.emit('contextDeleted', { sessionId });
            return true;
        } catch (error) {
            if (error.code !== 'ENOENT') {
                console.error(`[Context] Failed to delete context for session ${sessionId}:`, error);
            }
            return false;
        }
    }

    /**
     * Gets context statistics
     */
    getContextStats(sessionId) {
        const context = this.contexts.get(sessionId);
        if (!context) return null;

        return {
            sessionId,
            createdAt: context.createdAt,
            lastUpdated: context.lastUpdated,
            messageCount: context.conversationHistory.length,
            codeFiles: context.currentCodeState.size,
            snapshots: context.codeSnapshots.length,
            executions: context.executionHistory.length,
            ...context.metadata
        };
    }
}

module.exports = AIContextManager;
