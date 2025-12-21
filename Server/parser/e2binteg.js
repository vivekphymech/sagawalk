const StreamingArtifactProcessor = require('./parser')
const QRCode = require('qrcode')
const { Sandbox } = require('@e2b/code-interpreter');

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
            expoTimeout: options.expoTimeout || 240000, // 4 minutes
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
                Sandbox.create(
                    'This_one_sagawalk',
                    {
                        apiKey: 'e2b_6a5967b74886a621b8156ab8a260a1d2039d8417',
                        timeoutMs: 60_0000,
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



    async runCommand(command) {
        if (!this.sandbox) {
            console.error('[E2B] Sandbox not running. Cannot run command.');
            return;
        }

        const startTime = Date.now();
        console.log(`[E2B] Running command: ${command}`);

        try {
            const result = await this.sandbox.commands.run(command);
            const duration = Date.now() - startTime;
            console.log(`[E2B] Command "${command}" executed successfully in ${duration}ms`);
            if (result.stdout) console.log(`[E2B] stdout: ${result.stdout}`);
            if (result.stderr) console.error(`[E2B] stderr: ${result.stderr}`);
            return result;
        } catch (error) {
            const duration = Date.now() - startTime;
            console.error(`[E2B] Error running command "${command}" after ${duration}ms:`, {
                error: error.message,
                stack: error.stack,
                command
            });
            throw error;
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

        await this.sandbox.files.write(filePath, content)

        // Verify file was written by reading it back

    }

    async startExpoAndGetUrl() {
        if (!this.sandbox) {
            throw new Error('Sandbox not running. Cannot start Expo.');
        }

        // If Expo is already running, return the existing URL
        if (this.expoUrl) {
            console.log('[E2B] Expo already running at:', this.expoUrl);
            return this.expoUrl;
        }

        console.log('[E2B] Starting Expo and preparing QR URL...');

        return new Promise(async (resolve, reject) => {
            const timeout = setTimeout(() => {
                const errorMessage = `Expo server failed to start within ${this.config.expoTimeout}ms`;
                console.error(`[E2B] ${errorMessage}`);
                reject(new Error(errorMessage));
            }, this.config.expoTimeout);

            try {
                // 0️⃣ Kill any existing process on port 8081 to avoid conflicts
                try {
                    console.log('[E2B] Cleaning up port 8081...');
                    await this.sandbox.commands.run('fuser -k 8081/tcp');
                } catch (e) {
                    // Ignore error if no process is running or fuser is missing
                    console.log('[E2B] Port cleanup note:', e.message);
                }

                

                // 2️⃣ Start Expo server (don't await - let it run in background)
                this.sandbox.commands.run('npx expo start --web --port 8081', {
                    onStdout: data => console.log('stdout:', data),
                    onStderr: data => console.error('stderr:', data),
                    timeoutMs: 0,
                }).catch(err => console.error('[E2B] Background Expo command failed (ignore if sandbox stopped):', err.message));

                console.log('[E2B] Expo server starting... waiting for 40s before getting host.');

                // 3️⃣ Wait fixed time (adjust if needed)
                await new Promise(res => setTimeout(res, 40000)); // 40 seconds

                // 4️⃣ After waiting, get host for port 8081
                const host = this.sandbox.getHost(8081);
                console.log(`[E2B] Metro bundler assumed ready at: https://${host}`);

                this.expoUrl = `https://${host}`;
                clearTimeout(timeout);
                resolve(this.expoUrl);
            } catch (err) {
                clearTimeout(timeout);
                console.error('[E2B] Failed to start Expo:', err);
                reject(err);
            }
        });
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
