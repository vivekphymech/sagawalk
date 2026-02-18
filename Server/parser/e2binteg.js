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
            // console.log('[E2B] Sandbox not running.');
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

                // 1️⃣ Start Expo server (don't await - let it run in background)
                this.sandbox.commands.run('npx expo start --web --port 8081', {
                    onStdout: data => console.log('stdout:', data),
                    onStderr: data => console.error('stderr:', data),
                    timeoutMs: 0,
                }).catch(err => console.error('[E2B] Background Expo command failed (ignore if sandbox stopped):', err.message));

                // 2️⃣ Get the host URL immediately (this is the tunnel/proxy URL, available right away)
                const host = this.sandbox.getHost(8081);
                const url = `https://${host}`;
                console.log(`[E2B] Expo host URL: ${url}`);
                console.log('[E2B] Polling until web bundle is ready...');

                // 3️⃣ Poll the URL until the server actually responds with HTTP 200
                const POLL_INTERVAL = 3000; // Check every 3 seconds
                const startTime = Date.now();

                while (true) {
                    try {
                        const response = await this.sandbox.commands.run(
                            `curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:8081`
                        );
                        const statusCode = response.stdout?.trim();
                        const elapsed = Math.round((Date.now() - startTime) / 1000);

                        if (statusCode === '200') {
                            console.log(`[E2B] ✅ Expo web server ready! (HTTP 200 after ${elapsed}s)`);
                            this.expoUrl = url;
                            clearTimeout(timeout);
                            resolve(this.expoUrl);
                            return;
                        }

                        console.log(`[E2B] ⏳ Expo not ready yet (HTTP ${statusCode || 'no response'}, ${elapsed}s elapsed). Retrying in ${POLL_INTERVAL / 1000}s...`);
                    } catch (pollErr) {
                        const elapsed = Math.round((Date.now() - startTime) / 1000);
                        console.log(`[E2B] ⏳ Expo not ready yet (${pollErr.message}, ${elapsed}s elapsed). Retrying in ${POLL_INTERVAL / 1000}s...`);
                    }

                    await new Promise(res => setTimeout(res, POLL_INTERVAL));
                }
            } catch (err) {
                clearTimeout(timeout);
                console.error('[E2B] Failed to start Expo:', err);
                reject(err);
            }
        });
    }





    /**
     * Setup and deploy Convex backend in the sandbox
     * @param {string} deployKey - Convex deploy key (NEVER logged)
     * @param {string} convexUrl - Convex deployment URL
     * @returns {Object} - { success: boolean, convexUrl: string }
     */
    async setupConvex(deployKey, convexUrl) {
        if (!this.sandbox) {
            throw new Error('Sandbox not running. Cannot setup Convex.');
        }

        console.log('[E2B] Setting up Convex backend...');
        const startTime = Date.now();

        try {
            // 1. Install Convex packages if not pre-installed in template
            console.log('[E2B] Installing Convex packages...');
            await this.sandbox.commands.run(
                'npm install convex @convex-dev/auth @auth/core@0.37.0 --save',
                { timeoutMs: 60000 }
            );
            console.log('[E2B] Convex packages installed');

            // 2. Set the Convex URL as an environment variable for the Expo app
            console.log('[E2B] Setting EXPO_PUBLIC_CONVEX_URL...');
            await this.sandbox.commands.run(
                `echo "EXPO_PUBLIC_CONVEX_URL=${convexUrl}" >> .env.local`
            );

            // 3. Deploy Convex functions using the deploy key
            // The deploy key is passed as an env var, NEVER logged or stored
            console.log('[E2B] Deploying Convex functions...');
            const deployResult = await this.sandbox.commands.run(
                `CONVEX_DEPLOY_KEY="${deployKey}" npx convex deploy --cmd 'echo deploy_complete'`,
                { timeoutMs: 120000 } // 2 minutes for deploy
            );

            if (deployResult.stderr && deployResult.stderr.includes('Error')) {
                console.error('[E2B] Convex deploy had errors (stderr present)');
            }

            const duration = Date.now() - startTime;
            console.log(`[E2B] Convex setup completed in ${duration}ms`);

            return {
                success: true,
                convexUrl: convexUrl,
                duration
            };
        } catch (error) {
            const duration = Date.now() - startTime;
            console.error(`[E2B] Convex setup failed after ${duration}ms:`, error.message);
            throw error;
        }
    }

    getExpoUrl() {
        return this.expoUrl;
    }

    async processChunk(chunk) {
        const startTime = Date.now();
        const chunkSize = chunk ? chunk.length : 0;


        return await this.executeWithRetry(async (attempt) => {

            await this.executeWithTimeout(
                this.parser.processchunk(chunk),
                this.config.operationTimeout,
                'Chunk processing timed out'
            );

            const duration = Date.now() - startTime;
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
