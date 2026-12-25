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
        this.buildErrors = [];  // Captured bundling/build errors from Expo
        this.isStopping = false;

        // Configuration options
        this.config = {
            maxRetries: options.maxRetries || 3,
            retryDelay: options.retryDelay || 1000, // ms
            operationTimeout: options.operationTimeout || 30000, // 30 seconds
            sandboxTimeout: options.sandboxTimeout || 60000, // 60 seconds
            expoTimeout: options.expoTimeout || 240000, // 4 minutes
            sandboxLifetimeMs: options.sandboxLifetimeMs || 30 * 60 * 1000,
            readySandboxLifetimeMs: options.readySandboxLifetimeMs || 60 * 60 * 1000,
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

        const e2bApiKey = process.env.E2B_API_KEY;
            if (!e2bApiKey) {
                throw new Error('E2B_API_KEY environment variable is not set');
            }

            const sandbox = await this.executeWithTimeout(
                Sandbox.create(
                    'This_one_sagawalk',
                    {
                        apiKey: e2bApiKey,
                        timeoutMs: this.config.sandboxLifetimeMs,
                    }),
                this.config.sandboxTimeout,
                'Sandbox creation timed out'
            );

            const endTime = Date.now();
            const duration = endTime - startTime;
            this.sandboxCreationTime = duration;

            this.sandbox = sandbox;
            this.isStopping = false;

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
            this.isStopping = true;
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

    isExpectedBackgroundTermination(error) {
        const message = String(error?.message || error || '').toLowerCase();
        return this.isStopping || message.includes('terminated') || message.includes('sandbox timeout');
    }

    handleBackgroundCommandError(label, error) {
        if (this.isExpectedBackgroundTermination(error)) {
            console.log(`[E2B] ${label} stopped because the sandbox/process ended.`);
            return;
        }
        console.error(`[E2B] ${label} failed:`, error?.message || error);
    }

    async renewSandboxLifetime(timeoutMs = this.config.readySandboxLifetimeMs) {
        if (!this.sandbox || typeof this.sandbox.setTimeout !== 'function') {
            return false;
        }

        try {
            await this.sandbox.setTimeout(timeoutMs);
            console.log(`[E2B] Sandbox lifetime renewed for ${Math.round(timeoutMs / 60000)} minutes.`);
            return true;
        } catch (error) {
            console.warn('[E2B] Could not renew sandbox lifetime:', error.message);
            return false;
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
        let contentToWrite = content;

        if (filePath.endsWith('global.css') && contentToWrite) {
            const scrollbarStyle = '\n/* Hide scrollbars globally */\n::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }\n* { -ms-overflow-style: none !important; scrollbar-width: none !important; }';
            if (!contentToWrite.includes('Hide scrollbars globally')) {
                contentToWrite += scrollbarStyle;
            }
        }

        await this.sandbox.files.write(filePath, contentToWrite)

        // Verify file was written by reading it back

    }

    async fileExists(filePath) {
        if (!this.sandbox) return false;

        try {
            const result = await this.sandbox.commands.run(
                `test -f "${filePath}" && echo EXISTS || true`,
                { timeoutMs: 5000 }
            );
            return (result.stdout || '').includes('EXISTS');
        } catch (error) {
            return false;
        }
    }

    async hasGeneratedConvexApi() {
        return (
            await this.fileExists('/home/user/convex/_generated/api.js') ||
            await this.fileExists('/home/user/convex/_generated/api.d.ts')
        );
    }

    async findConvexGeneratedApiImports() {
        if (!this.sandbox) return [];

        try {
            const result = await this.sandbox.commands.run(
                'cd /home/user && grep -RIl "convex/_generated/api" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" . 2>/dev/null | grep -v node_modules | grep -v ".expo" || true',
                { timeoutMs: 10000 }
            );

            return (result.stdout || '')
                .split('\n')
                .map(line => line.trim())
                .filter(Boolean)
                .map(filePath => filePath.replace(/^\.\//, '/home/user/'));
        } catch (error) {
            console.warn('[E2B] Could not scan Convex generated API imports:', error.message);
            return [];
        }
    }

    async ensureConvexGeneratedApi({ requestId = 'unknown', convexEnabled = false } = {}) {
        const importFiles = await this.findConvexGeneratedApiImports();

        if (importFiles.length === 0) {
            return { ok: true, importsFound: false, generated: false, importFiles: [] };
        }

        if (await this.hasGeneratedConvexApi()) {
            return { ok: true, importsFound: true, generated: false, importFiles };
        }

        if (!convexEnabled) {
            return {
                ok: false,
                importsFound: true,
                generated: false,
                importFiles,
                message: `Generated code imports convex/_generated/api, but Convex backend is not enabled. Files: ${importFiles.join(', ')}`
            };
        }

        console.log(`[E2B] [${requestId}] Convex generated API missing; running codegen before Expo...`);
        let codegenOutput = '';
        try {
            const codegenResult = await this.sandbox.commands.run(
                'cd /home/user && npx convex codegen 2>&1',
                { timeoutMs: 45000 }
            );
            codegenOutput = `${codegenResult.stdout || ''}${codegenResult.stderr || ''}`;
        } catch (error) {
            const result = error.result || {};
            codegenOutput = `${result.stdout || ''}${result.stderr || ''}${error.message ? `\n${error.message}` : ''}`;
            return {
                ok: false,
                importsFound: true,
                generated: false,
                importFiles,
                message: `Convex codegen failed before Expo could start. ${codegenOutput.substring(0, 1200)}`
            };
        }

        if (await this.hasGeneratedConvexApi()) {
            console.log(`[E2B] [${requestId}] ✅ Convex generated API created before Expo`);
            return { ok: true, importsFound: true, generated: true, importFiles };
        }

        return {
            ok: false,
            importsFound: true,
            generated: false,
            importFiles,
            message: `Convex codegen did not create convex/_generated/api. Check generated convex/*.ts files. ${codegenOutput.substring(0, 1200)}`
        };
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
        // Reset build errors for this Expo session
        this.buildErrors = [];

        // Inject scrollbar-hiding styles into global.css if not already present
        try {
            console.log('[E2B] Injecting scrollbar-hiding styles into global.css...');
            await this.sandbox.commands.run(
                `grep -q "Hide scrollbars globally" /home/user/global.css || printf '\\n/* Hide scrollbars globally */\\n::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }\\n* { -ms-overflow-style: none !important; scrollbar-width: none !important; }\\n' >> /home/user/global.css`
            );
        } catch (cssErr) {
            console.warn('[E2B] Failed to inject scrollbar CSS:', cssErr.message);
        }

        // Patterns that indicate real build/bundling errors
        const BUILD_ERROR_PATTERNS = [
            'Unable to resolve',
            'Module not found',
            'Bundling failed',
            'SyntaxError',
            'TypeError',
            'Cannot find module',
            'Unexpected token',
            'error: ',
            'Error:',
            'Failed to compile',
            'ENOENT',
            'Import error',
        ];

        const isBuildError = (text) => BUILD_ERROR_PATTERNS.some(p => text.includes(p));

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
                // Capture stdout/stderr for build error detection
                this.sandbox.commands.run('npx expo start --web --port 8081', {
                    onStdout: data => {
                        console.log('stdout:', data);
                        if (isBuildError(data)) {
                            this.buildErrors.push(data.trim());
                            console.log('[E2B] ⚠️ Build error captured from stdout:', data.trim().substring(0, 200));
                        }
                    },
                    onStderr: data => {
                        console.error('stderr:', data);
                        if (isBuildError(data)) {
                            this.buildErrors.push(data.trim());
                            console.log('[E2B] ⚠️ Build error captured from stderr:', data.trim().substring(0, 200));
                        }
                    },
                    timeoutMs: 0,
                }).catch(err => this.handleBackgroundCommandError('Background Expo command', err));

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
                            await this.renewSandboxLifetime();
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
     * Returns any build/bundling errors captured from Expo's output.
     * @returns {string[]} Array of error strings
     */
    getBuildErrors() {
        return [...this.buildErrors];
    }

    clearBuildErrors() {
        this.buildErrors = [];
    }

    /**
     * Check for bundle errors by reading Expo's recent terminal output from the sandbox.
     * This is called AFTER the Expo URL is obtained to catch errors that occur during
     * the initial bundle (e.g., "Unable to resolve" errors that still yield HTTP 200).
     * @returns {Promise<string|null>} Error text if found, null otherwise
     */
    async checkForBundleErrors({ waitMs = 5000 } = {}) {
        if (!this.sandbox) return null;

        try {
            // Give Expo a moment to settle after HTTP 200 or file writes
            if (waitMs > 0) {
                await new Promise(res => setTimeout(res, waitMs));
            }

            // Check if there are any in-memory captured errors first
            if (this.buildErrors.length > 0) {
                const errorText = this.buildErrors.join('\n');
                console.log(`[E2B] 🔍 Found ${this.buildErrors.length} build errors in memory`);
                return errorText;
            }

            // Fetch index.html first and trigger the actual Metro JS bundle request so
            // Metro compiles index.ts BEFORE we report the app as ready.
            const htmlRes = await this.sandbox.commands.run(
                `curl -s --max-time 10 http://localhost:8081 2>/dev/null | head -c 10000`,
                { timeoutMs: 15000 }
            );

            const html = htmlRes.stdout || '';
            const htmlError = this._extractBundleError(html);
            if (htmlError) {
                console.log(`[E2B] 🔍 Found build error in HTML response:`, htmlError.substring(0, 200));
                return htmlError;
            }

            const scriptMatch = html.match(/src=["']([^"']*\.bundle[^"']*)["']/i);
            const bundlePath = scriptMatch
                ? scriptMatch[1]
                : '/index.ts.bundle?platform=web&dev=true&hot=false&lazy=true&transform.routerRoot=app';

            const bundleUrl = bundlePath.startsWith('http')
                ? bundlePath
                : `http://localhost:8081${bundlePath.startsWith('/') ? '' : '/'}${bundlePath}`;

            const bundleRes = await this.sandbox.commands.run(
                `status=$(curl -s -o /tmp/.bundle_check.out -w "%{http_code}" --max-time 45 "${bundleUrl}" 2>/dev/null || echo "000"); head=$(head -c 5000 /tmp/.bundle_check.out 2>/dev/null || true); rm -f /tmp/.bundle_check.out; printf "STATUS:%s\\n%s" "$status" "$head"`,
                { timeoutMs: 55000 }
            );

            const output = bundleRes.stdout || '';
            const firstNewline = output.indexOf('\n');
            const statusLine = firstNewline === -1 ? output : output.slice(0, firstNewline);
            const bundleHead = firstNewline === -1 ? '' : output.slice(firstNewline + 1);
            const httpStatus = statusLine.replace('STATUS:', '').trim();

            if (this.buildErrors.length > 0) {
                const errorText = this.buildErrors.join('\n');
                console.log(`[E2B] 🔍 Found ${this.buildErrors.length} build errors during bundling`);
                return errorText;
            }

            const bundleError = this._extractBundleError(bundleHead);
            if (bundleError) {
                console.log(`[E2B] 🔍 Found build error in bundle response:`, bundleError.substring(0, 200));
                return bundleError;
            }

            if (httpStatus && httpStatus !== '200' && httpStatus !== '000') {
                const fallbackError = bundleHead.trim().substring(0, 800) || `Metro bundler returned HTTP ${httpStatus}`;
                console.log(`[E2B] 🔍 Metro bundler returned HTTP ${httpStatus}:`, fallbackError.substring(0, 200));
                return fallbackError;
            }

            return null;
        } catch (err) {
            console.warn('[E2B] Error checking for bundle errors:', err.message);
            return null;
        }
    }

    _extractBundleError(body) {
        if (!body) return null;
        const patterns = [
            'Unable to resolve',
            'Bundling failed',
            'SyntaxError',
            'Module not found',
            'TransformError',
            'UnableToResolveError',
        ];
        if (!patterns.some(p => body.includes(p))) {
            return null;
        }
        const errorMatch = body.match(/(Unable to resolve[\s\S]{0,800}|Bundling failed[\s\S]{0,800}|SyntaxError[\s\S]{0,800}|Module not found[\s\S]{0,800}|TransformError[\s\S]{0,800}|"message"\s*:\s*"[\s\S]{0,800})/);
        return errorMatch ? errorMatch[0].trim() : body.substring(0, 800);
    }





    /**
     * Setup and deploy Convex backend in the sandbox
     * ⚠️ SECURITY: Deploy key is written to a temp env file, used by the CLI,
     * then immediately deleted. It never appears in command strings or logs.
     * @param {string} deployKey - Convex deploy key (NEVER logged)
     * @param {string} convexUrl - Convex deployment URL
     * @param {boolean} isUpdate - If true, skips npm install and auth key regeneration
     * @returns {Object} - { success: boolean, convexUrl: string, duration: number }
     */
    async deployConvexBackend(deployKey, convexUrl, isUpdate = false) {
        if (!this.sandbox) {
            throw new Error('Sandbox not running. Cannot deploy Convex.');
        }

        if (!deployKey || !convexUrl) {
            throw new Error('Deploy key and Convex URL are required');
        }

        console.log(`[E2B] Starting Convex backend deployment (${isUpdate ? 'update' : 'new'})...`);
        const startTime = Date.now();

        try {
            // 0. Kill existing background log streams to release CLI locks
            console.log('[E2B] [Convex] Closing previous background streams...');
            await this.sandbox.commands.run('pkill -f "convex logs" || true', { timeoutMs: 5000 }).catch(e => { });

            // 1. Convex packages are PRE-INSTALLED in the Docker template.
            // On a fresh deploy, just verify they exist (fast no-op).
            // On update, skip entirely.
            if (!isUpdate) {
                console.log('[E2B] [Convex] Verifying pre-installed Convex packages...');
                const checkResult = await this.sandbox.commands.run(
                    'cd /home/user && (test -d node_modules/convex && test -d node_modules/@convex-dev/auth && test -d node_modules/@auth/core && npx convex --version >/dev/null 2>&1 && echo CONVEX_PACKAGES_OK || true)',
                    { timeoutMs: 15000 }
                );
                const checkOutput = (checkResult.stdout || '') + (checkResult.stderr || '');
                if (!checkOutput.includes('CONVEX_PACKAGES_OK')) {
                    // Fallback: packages missing from template, install them
                    console.log('[E2B] [Convex] Packages not found in template, installing...');
                    await this.sandbox.commands.run(
                        'cd /home/user && npm install convex @convex-dev/auth @auth/core@0.37.0 --save 2>&1',
                        { timeoutMs: 90000 }
                    );
                    console.log('[E2B] [Convex] Packages installed (fallback)');
                } else {
                    console.log('[E2B] [Convex] ✅ Convex packages already pre-installed in template');
                }
            } else {
                console.log('[E2B] [Convex] Skipping package verification (update mode)');
            }

            // 2. Set the Convex URL for the Expo app (client-side env var)
            console.log('[E2B] [Convex] Setting EXPO_PUBLIC_CONVEX_URL...');
            await this.sandbox.files.write(
                '/home/user/.env.local',
                `EXPO_PUBLIC_CONVEX_URL=${convexUrl}\n`
            );

            // 3. Write deploy key to a temporary file — never in command string
            // This prevents the key from appearing in shell history or process lists
            await this.sandbox.files.write(
                '/home/user/.convex_deploy_key',
                deployKey
            );

            // 4. Set Convex Auth environment variables BEFORE deploy (ONLY on fresh create)
            if (!isUpdate) {
                console.log('[E2B] [Convex] Setting auth environment variables...');

                // Generate a cryptographically random AUTH_SECRET
                const authSecretResult = await this.sandbox.commands.run(
                    'openssl rand -hex 32',
                    { timeoutMs: 10000 }
                );
                const authSecret = (authSecretResult.stdout || '').trim();

                if (authSecret && authSecret.length >= 32) {
                    // Set AUTH_SECRET on the Convex deployment
                    await this.sandbox.commands.run(
                        `cd /home/user && CONVEX_DEPLOY_KEY=$(cat .convex_deploy_key) npx convex env set AUTH_SECRET "${authSecret}" 2>&1`,
                        { timeoutMs: 30000 }
                    );
                    console.log('[E2B] [Convex] AUTH_SECRET set successfully');

                    // Set SITE_URL (use the Convex URL itself as fallback)
                    const siteUrl = convexUrl.replace('.convex.cloud', '.convex.site');
                    await this.sandbox.commands.run(
                        `cd /home/user && CONVEX_DEPLOY_KEY=$(cat .convex_deploy_key) npx convex env set SITE_URL "${siteUrl}" 2>&1`,
                        { timeoutMs: 30000 }
                    );
                    console.log(`[E2B] [Convex] SITE_URL set to ${siteUrl}`);

                    // @convex-dev/auth modifies convex/tsconfig.json during setup.
                    // Generated apps sometimes omit it, so create the standard local config first.
                    await this.sandbox.commands.run(
                        `cd /home/user && mkdir -p convex && if [ ! -f convex/tsconfig.json ]; then printf '%s\n' '{' '  "compilerOptions": {' '    "allowJs": true,' '    "strict": true,' '    "module": "ESNext",' '    "moduleResolution": "Bundler",' '    "jsx": "react-jsx",' '    "skipLibCheck": true,' '    "allowSyntheticDefaultImports": true,' '    "noEmit": true' '  },' '  "include": ["./**/*"],' '  "exclude": ["./_generated"]' '}' > convex/tsconfig.json; fi`,
                        { timeoutMs: 10000 }
                    );
                    await this.sandbox.commands.run(
                        `cd /home/user && node -e "const fs=require('fs');const p='convex/tsconfig.json';const c=JSON.parse(fs.readFileSync(p,'utf8'));c.compilerOptions=c.compilerOptions||{};if(String(c.compilerOptions.moduleResolution||'').toLowerCase()==='bundler'&&!c.compilerOptions.module)c.compilerOptions.module='ESNext';fs.writeFileSync(p,JSON.stringify(c,null,2)+'\\n');"`,
                        { timeoutMs: 10000 }
                    );

                    // Use the official @convex-dev/auth command to generate and set both JWT_PRIVATE_KEY and JWKS
                    console.log('[E2B] [Convex] Generating Convex Auth Keys (JWT_PRIVATE_KEY and JWKS)...');
                    // The url is like https://zealous-mandrill-469.convex.cloud
                    const deploymentName = convexUrl.replace('https://', '').split('.')[0];
                    await this.sandbox.commands.run(
                        `cd /home/user && CONVEX_DEPLOY_KEY=$(cat .convex_deploy_key) CONVEX_DEPLOYMENT="${deploymentName}" npx @convex-dev/auth 2>&1`,
                        { timeoutMs: 30000 }
                    );
                    console.log('[E2B] [Convex] Auth keys generated successfully');
                    await this.sandbox.commands.run(
                        `cd /home/user && node -e "const fs=require('fs');const p='convex/tsconfig.json';const c=JSON.parse(fs.readFileSync(p,'utf8'));c.compilerOptions=c.compilerOptions||{};if(String(c.compilerOptions.moduleResolution||'').toLowerCase()==='bundler'&&!c.compilerOptions.module)c.compilerOptions.module='ESNext';fs.writeFileSync(p,JSON.stringify(c,null,2)+'\\n');"`,
                        { timeoutMs: 10000 }
                    );
                } else {
                    console.warn('[E2B] [Convex] Could not generate AUTH_SECRET, auth may not work');
                }
            } else {
                console.log('[E2B] [Convex] Skipping Auth Key generation (update mode)');
            }

            // 4.5 Generate Convex types before deploying
            // This ensures that the local `_generated` folder is created for the Expo bundler
            // even if the actual deployment fails or encounters warnings.
            console.log('[E2B] [Convex] Generating Convex types...');
            const codegenResult = await this.sandbox.commands.run(
                'cd /home/user && CONVEX_DEPLOY_KEY=$(cat .convex_deploy_key) npx convex codegen 2>&1',
                { timeoutMs: 45000 }
            );
            const codegenOutput = `${codegenResult.stdout || ''}${codegenResult.stderr || ''}`;
            const hasGeneratedApi = await this.hasGeneratedConvexApi();
            if (!hasGeneratedApi) {
                throw new Error(`Convex codegen failed to create convex/_generated/api. ${codegenOutput.substring(0, 1200)}`);
            }
            console.log('[E2B] [Convex] ✅ Convex types generated');

            // 5. Deploy using the deploy key from the file
            // Use "|| true" so the command never throws — we check success from output
            console.log('[E2B] [Convex] Deploying functions to Convex...');
            const deployResult = await this.sandbox.commands.run(
                'cd /home/user && CONVEX_DEPLOY_KEY=$(cat .convex_deploy_key) npx convex deploy --typecheck=disable --cmd "echo CONVEX_DEPLOY_SUCCESS" 2>&1 || true',
                { timeoutMs: 120000 }
            );

            const output = (deployResult.stdout || '') + (deployResult.stderr || '');

            // Log full deploy output for debugging
            console.log('[E2B] [Convex] Deploy output:', output.substring(0, 2000));

            // 6. Start streaming Convex logs to a file in the background so we have historical logs!
            console.log('[E2B] [Convex] Starting background log stream...');
            this.sandbox.commands.run(
                'cd /home/user && CONVEX_DEPLOY_KEY=$(cat .convex_deploy_key) nohup npx convex logs --prod >> /tmp/.convex_backend_logs 2>&1 &',
                { timeoutMs: 0 }
            ).catch(err => this.handleBackgroundCommandError('[Convex] Background log stream', err));

            // 7. Immediately delete the deploy key file
            await this.sandbox.commands.run('rm -f /home/user/.convex_deploy_key');
            console.log('[E2B] [Convex] Deploy key file cleaned up');

            // 7. Check if deploy was successful
            const success = output.includes('CONVEX_DEPLOY_SUCCESS') ||
                output.includes('Successfully deployed') ||
                (!output.includes('error:') && !output.includes('Error:') && !output.includes('✖'));

            if (!success) {
                console.error('[E2B] [Convex] Deploy FAILED. Full output:', output.substring(0, 2000));
            }

            const duration = Date.now() - startTime;
            console.log(`[E2B] [Convex] Deployment ${success ? 'completed' : 'FAILED'} in ${duration}ms`);

            return {
                success,
                convexUrl: convexUrl,
                duration,
                output: output.substring(0, 1000) // Truncated for safety
            };
        } catch (error) {
            // Clean up deploy key file on error
            try {
                await this.sandbox.commands.run('rm -f /home/user/.convex_deploy_key');
            } catch (cleanupErr) {
                // Ignore cleanup errors
            }

            const duration = Date.now() - startTime;
            // Log full error details including any stdout/stderr from the error object
            console.error(`[E2B] [Convex] Deploy failed after ${duration}ms:`, error.message);
            if (error.stdout) console.error('[E2B] [Convex] Deploy stdout:', error.stdout.substring(0, 2000));
            if (error.stderr) console.error('[E2B] [Convex] Deploy stderr:', error.stderr.substring(0, 2000));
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

    /**
     * Reset the parser's internal buffer to prevent incomplete/truncated artifacts
     * from bleeding into subsequent processing phases (e.g., self-healing).
     * @returns {string|null} The discarded buffer content, if any
     */
    resetParserBuffer() {
        return this.parser.resetBuffer();
    }

    hasPendingArtifact() {
        return typeof this.parser.hasPendingArtifact === 'function'
            ? this.parser.hasPendingArtifact()
            : false;
    }

    getPendingArtifactInfo() {
        return typeof this.parser.getPendingArtifactInfo === 'function'
            ? this.parser.getPendingArtifactInfo()
            : null;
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
