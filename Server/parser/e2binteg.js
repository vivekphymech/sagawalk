const StreamingArtifactProcessor = require('./parser')
const { Sandbox } = require('@e2b/code-interpreter');

class E2BManager {
    constructor() {
        this.sandbox = null;
        this.parser = new StreamingArtifactProcessor(
            (filePath, content) => this.writeFile(filePath, content),
            (command) => this.runCommand(command),
            (folderPath) => this.createFolder(folderPath)
        );
        this.expoUrl = null;
    }

    async startSandbox() {
        if (this.sandbox) {
            console.log('Sandbox already running.');
            return;
        }
        try {
            this.sandbox = await Sandbox.create(
                'vvwib0f9jpdm9452qybz',{
                apiKey: 'e2b_6a5967b74886a621b8156ab8a260a1d2039d8417',
            });
            console.log('Sandbox started successfully.');
        } catch (error) {
            console.error('Error starting sandbox:', error);
            throw error;
        }
    }

    async stopSandbox() {
        if (!this.sandbox) {
            console.log('Sandbox not running.');
            return;
        }
        try {
            await this.sandbox.close();
            this.sandbox = null;
            console.log('Sandbox stopped successfully.');
        } catch (error) {
            console.error('Error stopping sandbox:', error);
        }
    }

    async createFolder(folderPath) {
        if (!this.sandbox) {
            console.error('Sandbox not running. Cannot create folder.');
            return;
        }
        try {
            // E2B filesystem doesn't have a direct mkdir method, but we can use commands.run
            await this.sandbox.commands.run(`mkdir -p "${folderPath}"`);
            console.log(`Folder "${folderPath}" created successfully.`);
        } catch (error) {
            console.error(`Error creating folder "${folderPath}":`, error);
        }
    }

    async writeFile(filePath, content) {
        if (!this.sandbox) {
            console.error('Sandbox not running. Cannot write file.');
            return;
        }
        try {
            await this.sandbox.filesystem.write(filePath, content);
            console.log(`File "${filePath}" written successfully.`);
        } catch (error) {
            console.error(`Error writing file "${filePath}":`, error);
        }
    }

    async runCommand(command) {
        if (!this.sandbox) {
            console.error('Sandbox not running. Cannot run command.');
            return;
        }
        try {
            const { stdout, stderr } = await this.sandbox.commands.run(command);
            console.log('STDOUT:', stdout);
            console.error('STDERR:', stderr);
            console.log(`Command "${command}" executed successfully.`);
        } catch (error) {
            console.error(`Error executing command "${command}":`, error);
        }
    }

    async startExpoAndGetUrl() {
        if (!this.sandbox) {
            throw new Error('Sandbox not running. Cannot start Expo.');
        }
    
        return new Promise(async (resolve, reject) => {
            try {
                let stdoutBuffer = '';
    
                const expoProcess = await this.sandbox.commands.run(
                    'npx expo start --tunnel',
                    {
                        background: true,
                        onStdout: (data) => {
                            console.log('Expo stdout:', data);
                            stdoutBuffer += data.line + '\n';
    
                            // Try to detect expo tunnel URL from stdout
                            const urlMatch = data.line.match(/exp:\/\/u\.expo\.dev\/[^\s"]+/);
                            if (urlMatch) {
                                const expoUrl = urlMatch[0];
                                console.log(`Found Expo URL: ${expoUrl}`);
                                this.expoUrl = expoUrl;
                                resolve(expoUrl);
    
                                
                            }
                        },
                        onStderr: (data) => {
                            console.error('Expo stderr:', data);
                        },
                        onExit: () => {
                            if (!this.expoUrl) {
                                console.warn('Expo process exited before tunnel URL was detected.');
                                reject(new Error('Expo process exited without providing a URL.'));
                            }
                        }
                    }
                );
            } catch (error) {
                console.error('Error starting Expo:', error);
                reject(error);
            }
        });
    }


    

    getExpoUrl() {
        return this.expoUrl;
    }

    processChunk(chunk) {
        this.parser.processchunk(chunk);
    }

}
module.exports = E2BManager;
