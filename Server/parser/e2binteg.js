const StreamingArtifactProcessor = require('./parser')
// Use the correct E2B package
const { Sandbox } = require('e2b');

class E2BManager {
    constructor(options = {}) {
        this.sandbox = null;
        this.parser = new StreamingArtifactProcessor(
            (filePath, content) => this.writeFile(filePath, content),
            (command) => this.runCommand(command),
            (folderPath) => this.createFolder(folderPath)
        );
        this.expoUrl = null;
        this.sandboxCreationTime = null;
        this.operationStartTime = null;
        
        // Configuration options
        this.config = {
            maxRetries: options.maxRetries || 3,
            retryDelay: options.retryDelay || 1000, // ms
            operationTimeout: options.operationTimeout || 30000, // 30 seconds
            sandboxTimeout: options.sandboxTimeout || 60000, // 60 seconds
            expoTimeout: options.expoTimeout || 120000, // 2 minutes
            ...options
        };
    }

    async startSandbox() {
        if (this.sandbox) {
            console.log('[E2B] Sandbox already running.');
            return;
        }
        
        const startTime = Date.now();
        this.operationStartTime = startTime;
        console.log(`[E2B] Starting sandbox creation at ${new Date(startTime).toISOString()}`);
        
        return await this.executeWithRetry(async (attempt) => {
            console.log(`[E2B] Attempt ${attempt}: Creating sandbox with template vvwib0f9jpdm9452qybz`);
            
            const sandbox = await this.executeWithTimeout(
                Sandbox.create({
                    template: 'vvwib0f9jpdm9452qybz',
                    apiKey: 'e2b_6a5967b74886a621b8156ab8a260a1d2039d8417',
                }),
                this.config.sandboxTimeout,
                'Sandbox creation timed out'
            );
            
            const endTime = Date.now();
            const duration = endTime - startTime;
            this.sandboxCreationTime = duration;
            
            this.sandbox = sandbox;
            
            console.log(`[E2B] Sandbox created successfully in ${duration}ms`);
            console.log(`[E2B] Sandbox ID: ${this.sandbox.id || 'unknown'}`);
            console.log(`[E2B] Sandbox status: ${this.sandbox.status || 'running'}`);
            
            // Debug: Log available methods
            console.log(`[E2B] Sandbox object keys:`, Object.keys(this.sandbox));
            console.log(`[E2B] Has files API:`, !!this.sandbox.files);
            console.log(`[E2B] Has commands API:`, !!this.sandbox.commands);
            console.log(`[E2B] Has kill method:`, typeof this.sandbox.kill === 'function');
            
            return sandbox;
        }, 'startSandbox');
    }

    async stopSandbox() {
        if (!this.sandbox) {
            console.log('[E2B] Sandbox not running.');
            return;
        }
        try {
            console.log('[E2B] Shutting down sandbox...');
            await this.sandbox.kill();
            this.sandbox = null;
            console.log('[E2B] Sandbox stopped successfully.');
        } catch (error) {
            console.error('[E2B] Error stopping sandbox:', error);
            // Still set sandbox to null even if cleanup failed
            this.sandbox = null;
        }
    }

    async createFolder(folderPath) {
        if (!this.sandbox) {
            console.error('[E2B] Sandbox not running. Cannot create folder.');
            return;
        }
        
        const startTime = Date.now();
        console.log(`[E2B] Creating folder: ${folderPath}`);
        
        try {
            await this.sandbox.commands.run(`mkdir -p "${folderPath}"`);
            const duration = Date.now() - startTime;
            console.log(`[E2B] Folder "${folderPath}" created successfully in ${duration}ms`);
        } catch (error) {
            const duration = Date.now() - startTime;
            console.error(`[E2B] Error creating folder "${folderPath}" after ${duration}ms:`, {
                error: error.message,
                stack: error.stack,
                folderPath
            });
        }
    }

    async writeFile(filePath, content) {
        if (!this.sandbox) {
            console.error('[E2B] Sandbox not running. Cannot write file.');
            return;
        }
        
        const startTime = Date.now();
        const contentSize = content ? content.length : 0;
        console.log(`[E2B] Writing file: ${filePath} (${contentSize} characters)`);
        
        return await this.executeWithRetry(async (attempt) => {
            console.log(`[E2B] Attempt ${attempt}: Writing file ${filePath}`);
            console.log(`[E2B] Using sandbox.files.write API`);
            
            await this.executeWithTimeout(
                this.sandbox.files.write(filePath, content),
                this.config.operationTimeout,
                `File write operation timed out for ${filePath}`
            );
            
            const duration = Date.now() - startTime;
            console.log(`[E2B] File "${filePath}" written successfully in ${duration}ms`);
            
            // Verify file was written by reading it back
            try {
                const readContent = await this.sandbox.files.read(filePath);
                console.log(`[E2B] File verification: ${filePath} contains ${readContent.length} characters`);
            } catch (verifyError) {
                console.warn(`[E2B] Could not verify file ${filePath}:`, verifyError.message);
            }
        }, 'writeFile', { filePath, contentSize });
    }

    async runCommand(command) {
        if (!this.sandbox) {
            console.error('[E2B] Sandbox not running. Cannot run command.');
            return;
        }
        
        const startTime = Date.now();
        console.log(`[E2B] Executing command: ${command}`);
        
        return await this.executeWithRetry(async (attempt) => {
            console.log(`[E2B] Attempt ${attempt}: Executing command ${command}`);
            
            const result = await this.executeWithTimeout(
                this.sandbox.commands.run(command),
                this.config.operationTimeout,
                `Command execution timed out: ${command}`
            );
            
            const duration = Date.now() - startTime;
            const { stdout, stderr, exitCode } = result;
            
            console.log(`[E2B] Command "${command}" completed in ${duration}ms`);
            console.log(`[E2B] Exit code: ${exitCode}`);
            if (stdout) console.log(`[E2B] STDOUT: ${stdout}`);
            if (stderr) console.error(`[E2B] STDERR: ${stderr}`);
            
            return result;
        }, 'runCommand', { command });
    }

    async startExpoAndGetUrl() {
        if (!this.sandbox) {
            throw new Error('Sandbox not running. Cannot start Expo.');
        }
    
        return await this.executeWithRetry(async (attempt) => {
            console.log(`[E2B] Attempt ${attempt}: Getting Expo server URL`);
            
            try {
                // The template automatically starts Expo via compile_page.sh
                // We just need to wait for it to be ready and get the public URL
                
                console.log('[E2B] Waiting for Expo server to be ready (started by template)...');
                let serverReady = false;
                let attempts = 0;
                const maxAttempts = 60; // 60 seconds timeout
                
                // Check both common Expo ports
                const portsToCheck = [19000, 8081];
                let workingPort = null;
                
                for (const port of portsToCheck) {
                    console.log(`[E2B] Checking if Expo is running on port ${port}...`);
                    
                    attempts = 0;
                    while (!serverReady && attempts < maxAttempts) {
                        try {
                            // Check if Expo server is responding on this port
                            const healthCheck = await this.sandbox.commands.run(
                                `curl -s http://localhost:${port} --max-time 3 --connect-timeout 2 || echo "not ready"`
                            );
                            
                            if (healthCheck.stdout && !healthCheck.stdout.includes('not ready') && healthCheck.stdout.trim().length > 0) {
                                serverReady = true;
                                workingPort = port;
                                console.log(`[E2B] Expo server is ready on port ${port}!`);
                                break;
                            } else {
                                attempts++;
                                await this.sleep(1000);
                                if (attempts % 10 === 0) {
                                    console.log(`[E2B] Still waiting for Expo server on port ${port}... (${attempts}s)`);
                                }
                            }
                        } catch (checkError) {
                            attempts++;
                            await this.sleep(1000);
                        }
                    }
                    
                    if (serverReady) break;
                }
                
                if (!serverReady || !workingPort) {
                    // Last resort: check what processes are running
                    console.log('[E2B] Checking running processes...');
                    const processCheck = await this.sandbox.commands.run('ps aux | grep -E "expo|react-native|node" | grep -v grep || echo "no processes"');
                    console.log('[E2B] Running processes:', processCheck.stdout);
                    
                    // Try to start Expo manually
                    console.log('[E2B] Attempting to start Expo manually...');
                    await this.sandbox.commands.run(
                        'cd /home/user && npx expo start --port 19000 --non-interactive &',
                        { background: true }
                    );
                    
                    // Wait a bit more
                    await this.sleep(10000);
                    
                    // Check again
                    const finalCheck = await this.sandbox.commands.run(
                        'curl -s http://localhost:19000 --max-time 3 || echo "still not ready"'
                    );
                    
                    if (finalCheck.stdout && !finalCheck.stdout.includes('still not ready')) {
                        workingPort = 19000;
                        serverReady = true;
                    } else {
                        throw new Error('Expo server failed to start on any port within timeout period');
                    }
                }
                
                // Get the public URL using E2B's getHost method
                const host = this.sandbox.getHost(workingPort);
                const expoUrl = `https://${host}`;
                
                console.log(`[E2B] Expo server found on port ${workingPort}!`);
                console.log(`[E2B] Public URL: ${expoUrl}`);
                
                // Verify the URL works
                try {
                    const urlTest = await this.sandbox.commands.run(`curl -s ${expoUrl} --max-time 5 | head -c 100`);
                    console.log(`[E2B] URL test result: ${urlTest.stdout ? 'accessible' : 'may not be ready yet'}`);
                } catch (testError) {
                    console.log(`[E2B] URL test failed, but proceeding: ${testError.message}`);
                }
                
                this.expoUrl = expoUrl;
                return expoUrl;
                
            } catch (error) {
                console.error(`[E2B] Error getting Expo URL on attempt ${attempt}:`, error.message);
                throw error;
            }
        }, 'startExpoAndGetUrl');
    }


    

    getExpoUrl() {
        return this.expoUrl;
    }

    async processChunk(chunk) {
        const startTime = Date.now();
        const chunkSize = chunk ? chunk.length : 0;
        console.log(`[E2B] Processing chunk of size ${chunkSize}`);
        
        return await this.executeWithRetry(async (attempt) => {
            console.log(`[E2B] Attempt ${attempt}: Processing chunk`);
            
            await this.executeWithTimeout(
                this.parser.processchunk(chunk),
                this.config.operationTimeout,
                'Chunk processing timed out'
            );
            
            const duration = Date.now() - startTime;
            console.log(`[E2B] Chunk processed successfully in ${duration}ms`);
        }, 'processChunk', { chunkSize });
    }

    // Utility methods for retry and timeout logic
    async executeWithRetry(operation, operationName = 'operation', context = {}) {
        let lastError;
        
        for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
            try {
                const result = await operation(attempt);
                if (attempt > 1) {
                    console.log(`[E2B] ${operationName} succeeded on attempt ${attempt}`);
                }
                return result;
            } catch (error) {
                lastError = error;
                console.error(`[E2B] ${operationName} failed on attempt ${attempt}:`, {
                    error: error.message,
                    context,
                    attempt,
                    maxRetries: this.config.maxRetries
                });
                
                if (attempt < this.config.maxRetries) {
                    const delay = this.config.retryDelay * attempt; // Exponential backoff
                    console.log(`[E2B] Retrying ${operationName} in ${delay}ms...`);
                    await this.sleep(delay);
                } else {
                    console.error(`[E2B] ${operationName} failed after ${this.config.maxRetries} attempts`);
                }
            }
        }
        
        throw lastError;
    }

    async executeWithTimeout(promise, timeoutMs, timeoutMessage) {
        return Promise.race([
            promise,
            new Promise((_, reject) => {
                setTimeout(() => {
                    reject(new Error(`${timeoutMessage} (timeout: ${timeoutMs}ms)`));
                }, timeoutMs);
            })
        ]);
    }

    async sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

}
module.exports = E2BManager;
