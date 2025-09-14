const EventEmitter = require('events');

class ContextAwareMessageProcessor extends EventEmitter {
    constructor(contextManager, sessionId, options = {}) {
        super();
        this.contextManager = contextManager;
        this.sessionId = sessionId;
        this.buffer = '';
        this.currentTextChunk = '';
        this.isProcessingXML = false;
        this.currentResponse = '';
        this.processingStartTime = Date.now();
        
        this.config = {
            captureAll: options.captureAll !== false,
            storeCodeChanges: options.storeCodeChanges !== false,
            storeExecutions: options.storeExecutions !== false,
            ...options
        };
    }

    async processChunk(chunk) {
        this.buffer += chunk;
        this.currentResponse += chunk;
        
        // Process the buffer to extract text and XML
        await this.extractTextAndXML();
    }

    async extractTextAndXML() {
        let processedUpTo = 0;
        
        while (true) {
            const xmlStart = this.buffer.indexOf('<sagawalkArtifact', processedUpTo);
            
            if (xmlStart === -1) {
                // No more XML tags, everything from processedUpTo is text
                const remainingText = this.buffer.slice(processedUpTo);
                if (remainingText.trim()) {
                    this.currentTextChunk += remainingText;
                    this.emit('textChunk', remainingText);
                }
                break;
            }
            
            // There's text before the XML tag
            if (xmlStart > processedUpTo) {
                const textBeforeXML = this.buffer.slice(processedUpTo, xmlStart);
                if (textBeforeXML.trim()) {
                    this.currentTextChunk += textBeforeXML;
                    this.emit('textChunk', textBeforeXML);
                }
            }
            
            // Find the end of the XML tag
            const tagEnd = this.buffer.indexOf('>', xmlStart);
            if (tagEnd === -1) {
                // Incomplete tag, wait for more data
                break;
            }
            
            const isSelfClosing = this.buffer.charAt(tagEnd - 1) === '/';
            let xmlEnd;
            
            if (isSelfClosing) {
                xmlEnd = tagEnd + 1;
            } else {
                const closingTag = this.buffer.indexOf('</sagawalkArtifact>', tagEnd);
                if (closingTag === -1) {
                    // Incomplete XML, wait for more data
                    break;
                }
                xmlEnd = closingTag + '</sagawalkArtifact>'.length;
            }
            
            // Extract the complete XML tag
            const xmlTag = this.buffer.slice(xmlStart, xmlEnd);
            
            // Extract metadata for user-friendly messages
            const type = this.extractAttribute(xmlTag, 'type');
            const filePath = this.extractAttribute(xmlTag, 'filePath');
            
            // Store code changes in context if enabled
            if (this.config.storeCodeChanges && type === 'file' && filePath) {
                await this.handleFileOperation(xmlTag, type, filePath);
            }
            
            // Emit processing event
            this.emit('xmlProcessing', { type, filePath, xmlTag });
            
            processedUpTo = xmlEnd;
        }
        
        // Keep unprocessed part in buffer
        this.buffer = this.buffer.slice(processedUpTo);
    }

    async handleFileOperation(xmlTag, type, filePath) {
        try {
            // Extract file content from XML
            const contentMatch = xmlTag.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
            let content = '';
            
            if (contentMatch) {
                content = contentMatch[1];
            } else {
                // Try to extract content between tags if not CDATA
                const tagStart = xmlTag.indexOf('>') + 1;
                const tagEnd = xmlTag.lastIndexOf('</sagawalkArtifact>');
                if (tagEnd > tagStart) {
                    content = xmlTag.slice(tagStart, tagEnd).trim();
                }
            }

            // Check if file already exists in context to determine operation
            const context = this.contextManager.getContext(this.sessionId);
            const fileExists = context && context.currentCodeState.has(filePath);
            const operation = fileExists ? 'update' : 'create';
            
            // Log the operation for visibility
            if (fileExists) {
                console.log(`[ContextProcessor] Updating existing file: ${filePath} (${content.length} chars)`);
            } else {
                console.log(`[ContextProcessor] Creating new file: ${filePath} (${content.length} chars)`);
            }

            // Update code state in context
            await this.contextManager.updateCodeState(
                this.sessionId,
                filePath,
                content,
                operation
            );

        } catch (error) {
            console.error(`[ContextProcessor] Failed to handle file operation for ${filePath}:`, error);
        }
    }

    async handleCommandExecution(command, result) {
        if (!this.config.storeExecutions) return;

        try {
            await this.contextManager.addExecutionResult(this.sessionId, {
                command,
                exitCode: result.exitCode || 0,
                stdout: result.stdout || '',
                stderr: result.stderr || '',
                duration: result.duration || null,
                type: this.determineCommandType(command)
            });

            console.log(`[ContextProcessor] Stored execution result for: ${command}`);
        } catch (error) {
            console.error(`[ContextProcessor] Failed to store execution result:`, error);
        }
    }

    determineCommandType(command) {
        if (command.includes('npm install') || command.includes('yarn install')) return 'install';
        if (command.includes('npm run build') || command.includes('yarn build')) return 'build';
        if (command.includes('npm test') || command.includes('yarn test')) return 'test';
        if (command.includes('expo start') || command.includes('npx expo')) return 'expo';
        return 'command';
    }

    extractAttribute(tag, attributeName) {
        const regex = new RegExp(`${attributeName}\\\\s*=\\\\s*[\"']([^\"']*)[\"']`, 'i');
        const match = tag.match(regex);
        return match ? match[1] : null;
    }

    // Get user-friendly message for processing activities
    getProcessingMessage(type, filePath) {
        switch (type) {
            case 'folder':
                return `📁 Creating folder: ${filePath}`;
            case 'file':
                const fileName = filePath ? filePath.split('/').pop() : 'file';
                const folderPath = filePath ? filePath.substring(0, filePath.lastIndexOf('/')) : '';
                return `📄 Creating file: ${fileName}${folderPath ? ` in ${folderPath}` : ''}`;
            case 'shell':
                return `⚡ Running setup commands...`;
            default:
                return `🔧 Processing ${type}...`;
        }
    }

    async finalize() {
        // Store the complete AI response in context
        if (this.config.captureAll && this.currentResponse) {
            try {
                await this.contextManager.addConversationMessage(this.sessionId, {
                    role: 'assistant',
                    content: this.currentResponse,
                    model: 'gemini-2.5-flash',
                    metadata: {
                        processingTime: Date.now() - this.processingStartTime,
                        textLength: this.currentResponse.length,
                        hasCodeChanges: this.buffer.includes('<sagawalkArtifact')
                    }
                });

                console.log(`[ContextProcessor] Stored AI response (${this.currentResponse.length} chars)`);
            } catch (error) {
                console.error(`[ContextProcessor] Failed to store AI response:`, error);
            }
        }

        // Emit any remaining text
        if (this.currentTextChunk.trim()) {
            this.emit('finalText', this.currentTextChunk);
        }

        // Create a snapshot of the final state
        if (this.config.storeCodeChanges) {
            try {
                await this.contextManager.createCodeSnapshot(
                    this.sessionId,
                    `AI Response completed at ${new Date().toISOString()}`
                );
                console.log(`[ContextProcessor] Created final code snapshot`);
            } catch (error) {
                console.error(`[ContextProcessor] Failed to create code snapshot:`, error);
            }
        }
    }

    // Helper method to get current context stats
    async getContextStats() {
        return this.contextManager.getContextStats(this.sessionId);
    }

    // Helper method to get recent context for debugging
    async getRecentContext(options = {}) {
        return await this.contextManager.getContextForAI(this.sessionId, options);
    }
}

module.exports = ContextAwareMessageProcessor;
