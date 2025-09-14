const E2BManager = require('../parser/e2binteg');
const StreamingArtifactProcessor = require('../parser/parser');

class ContextAwareE2BManager extends E2BManager {
    constructor(contextManager, sessionId, options = {}) {
        super(options);
        this.contextManager = contextManager;
        this.sessionId = sessionId;
        
        // Override the parser with a context-aware version
        this.parser = new ContextAwareStreamingArtifactProcessor(
            (filePath, content) => this.writeFileWithContext(filePath, content),
            (command) => this.runCommandWithContext(command),
            (folderPath) => this.createFolderWithContext(folderPath),
            this.contextManager,
            this.sessionId
        );
    }

    async writeFileWithContext(filePath, content) {
        const startTime = Date.now();
        
        try {
            // Check if file already exists in context
            const context = this.contextManager.getContext(this.sessionId);
            const fileExists = context && context.currentCodeState.has(filePath);
            const operation = fileExists ? 'update' : 'create';
            
            console.log(`[ContextE2B] ${operation === 'create' ? 'Creating' : 'Updating'} file: ${filePath} (${content.length} chars)`);
            
            // Call the original writeFile method
            await this.writeFile(filePath, content);
            
            // Store in context with correct operation
            await this.contextManager.updateCodeState(
                this.sessionId,
                filePath,
                content,
                operation
            );

            console.log(`[ContextE2B] File ${operation}d and stored in context: ${filePath}`);
        } catch (error) {
            // Store the error in context
            await this.contextManager.addExecutionResult(this.sessionId, {
                command: `writeFile ${filePath}`,
                exitCode: 1,
                stdout: '',
                stderr: error.message,
                duration: Date.now() - startTime,
                type: 'file_operation',
                filePath
            });
            
            console.error(`[ContextE2B] Failed to write file ${filePath}:`, error);
            throw error;
        }
    }

    async runCommandWithContext(command) {
        const startTime = Date.now();
        
        try {
            console.log(`[ContextE2B] Running command: ${command}`);
            
            // Use the sandbox to run the command
            if (!this.sandbox) {
                throw new Error('Sandbox not running');
            }

            const result = await this.sandbox.commands.run(command);
            const duration = Date.now() - startTime;

            // Store execution result in context
            await this.contextManager.addExecutionResult(this.sessionId, {
                command,
                exitCode: result.exitCode || 0,
                stdout: result.stdout || '',
                stderr: result.stderr || '',
                duration,
                type: this.determineCommandType(command)
            });

            console.log(`[ContextE2B] Command completed in ${duration}ms: ${command}`);
            return result;
        } catch (error) {
            const duration = Date.now() - startTime;
            
            // Store the error in context
            await this.contextManager.addExecutionResult(this.sessionId, {
                command,
                exitCode: 1,
                stdout: '',
                stderr: error.message,
                duration,
                type: this.determineCommandType(command)
            });
            
            console.error(`[ContextE2B] Command failed after ${duration}ms: ${command}`, error);
            throw error;
        }
    }

    async createFolderWithContext(folderPath) {
        const startTime = Date.now();
        
        try {
            await this.createFolder(folderPath);
            
            // Store folder creation in context
            await this.contextManager.addExecutionResult(this.sessionId, {
                command: `mkdir -p "${folderPath}"`,
                exitCode: 0,
                stdout: `Folder created: ${folderPath}`,
                stderr: '',
                duration: Date.now() - startTime,
                type: 'folder_operation'
            });

            console.log(`[ContextE2B] Folder created and logged: ${folderPath}`);
        } catch (error) {
            // Store the error in context
            await this.contextManager.addExecutionResult(this.sessionId, {
                command: `mkdir -p "${folderPath}"`,
                exitCode: 1,
                stdout: '',
                stderr: error.message,
                duration: Date.now() - startTime,
                type: 'folder_operation'
            });
            
            console.error(`[ContextE2B] Failed to create folder ${folderPath}:`, error);
            throw error;
        }
    }

    determineCommandType(command) {
        if (command.includes('npm install') || command.includes('yarn install')) return 'install';
        if (command.includes('npm run build') || command.includes('yarn build')) return 'build';
        if (command.includes('npm test') || command.includes('yarn test')) return 'test';
        if (command.includes('expo start') || command.includes('npx expo')) return 'expo';
        if (command.includes('mkdir')) return 'folder_operation';
        return 'command';
    }

    // Override startExpoAndGetUrl to store result in context
    async startExpoAndGetUrl() {
        const startTime = Date.now();
        
        try {
            const url = await super.startExpoAndGetUrl();
            const duration = Date.now() - startTime;
            
            // Store successful Expo start in context
            await this.contextManager.addExecutionResult(this.sessionId, {
                command: 'expo start',
                exitCode: 0,
                stdout: `Expo started successfully: ${url}`,
                stderr: '',
                duration,
                type: 'expo'
            });

            console.log(`[ContextE2B] Expo started and logged: ${url}`);
            return url;
        } catch (error) {
            const duration = Date.now() - startTime;
            
            // Store Expo start failure in context
            await this.contextManager.addExecutionResult(this.sessionId, {
                command: 'expo start',
                exitCode: 1,
                stdout: '',
                stderr: error.message,
                duration,
                type: 'expo'
            });
            
            console.error(`[ContextE2B] Expo start failed:`, error);
            throw error;
        }
    }

    // Get current project state from sandbox and store in context
    async synchronizeProjectState() {
        if (!this.sandbox) {
            console.warn('[ContextE2B] Cannot synchronize - sandbox not running');
            return;
        }

        try {
            console.log('[ContextE2B] Synchronizing project state...');
            
            // Get all project files
            const findResult = await this.sandbox.commands.run(
                'find /home/user -type f \\( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.json" -o -name "*.css" -o -name "*.html" -o -name "*.md" \\) | grep -v node_modules | head -50'
            );

            if (findResult.stdout) {
                const filePaths = findResult.stdout.trim().split('\n').filter(path => path.length > 0);
                
                console.log(`[ContextE2B] Found ${filePaths.length} files to synchronize`);
                
                for (const filePath of filePaths) {
                    try {
                        const content = await this.sandbox.files.read(filePath);
                        await this.contextManager.updateCodeState(
                            this.sessionId,
                            filePath,
                            content,
                            'read'
                        );
                    } catch (readError) {
                        console.warn(`[ContextE2B] Could not read file ${filePath}:`, readError.message);
                    }
                }
            }

            // Create a snapshot of the synchronized state
            await this.contextManager.createCodeSnapshot(
                this.sessionId,
                `Project state synchronized at ${new Date().toISOString()}`
            );

            console.log('[ContextE2B] Project state synchronization completed');
        } catch (error) {
            console.error('[ContextE2B] Failed to synchronize project state:', error);
        }
    }

    // Restore code state from context to sandbox
    async restoreCodeState() {
        if (!this.sandbox) {
            console.warn('[ContextE2B] Cannot restore code state - sandbox not running');
            return;
        }

        try {
            const context = this.contextManager.getContext(this.sessionId);
            if (!context || context.currentCodeState.size === 0) {
                console.log('[ContextE2B] No code state to restore');
                return;
            }

            console.log(`[ContextE2B] Restoring ${context.currentCodeState.size} files to sandbox...`);
            let restoredFiles = 0;
            let failedFiles = 0;

            for (const [filePath, fileData] of context.currentCodeState) {
                try {
                    // Create directory structure first
                    const dirPath = filePath.substring(0, filePath.lastIndexOf('/'));
                    if (dirPath) {
                        await this.sandbox.commands.run(`mkdir -p "${dirPath}"`);
                    }

                    // Write the file
                    await this.sandbox.files.write(filePath, fileData.content);
                    restoredFiles++;
                    console.log(`[ContextE2B] Restored: ${filePath} (${fileData.size} bytes)`);
                } catch (error) {
                    failedFiles++;
                    console.error(`[ContextE2B] Failed to restore ${filePath}:`, error.message);
                }
            }

            console.log(`[ContextE2B] Code state restoration completed: ${restoredFiles} files restored, ${failedFiles} failed`);
            
            // Create a snapshot after restoration
            await this.contextManager.createCodeSnapshot(
                this.sessionId,
                `Code state restored to sandbox at ${new Date().toISOString()}`
            );

        } catch (error) {
            console.error('[ContextE2B] Failed to restore code state:', error);
            throw error;
        }
    }

    // Get context-aware status
    async getContextStatus() {
        const contextStats = this.contextManager.getContextStats(this.sessionId);
        const sandboxStatus = {
            sandboxRunning: !!this.sandbox,
            sandboxId: this.sandbox?.id || null,
            expoUrl: this.expoUrl,
            sandboxCreationTime: this.sandboxCreationTime
        };

        return {
            context: contextStats,
            sandbox: sandboxStatus,
            lastSynchronized: new Date().toISOString()
        };
    }
}

// Context-aware version of StreamingArtifactProcessor
class ContextAwareStreamingArtifactProcessor extends StreamingArtifactProcessor {
    constructor(writeFile, runCommand, createFolder, contextManager, sessionId) {
        super(writeFile, runCommand, createFolder);
        this.contextManager = contextManager;
        this.sessionId = sessionId;
    }

    async processchunk(chunk) {
        // Call the parent method
        await super.processchunk(chunk);
        
        // Additional context processing can be added here if needed
        // For now, the context capture happens in the wrapper methods above
    }
}

module.exports = ContextAwareE2BManager;
