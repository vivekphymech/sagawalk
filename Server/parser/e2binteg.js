
const { StreamingArtifactProcessor } = require('./parser');
const { Sandbox } = require('@e2b/code-interpreter');

class E2BManager {
    constructor() {
        this.sandbox = null;
        this.parser = new StreamingArtifactProcessor(
            (filePath, content) => this.writeFile(filePath, content),
            (command) => this.runCommand(command)
        );
    }

    async startSandbox() {
        if (this.sandbox) {
            console.log('Sandbox already running.');
            return;
        }
        try {
            this.sandbox = await Sandbox.create({
                template: 'This_one_sagawalk_bitch',
                apiKey: 'sk_e2b_e6ce9c2bca770ea41b717985beb8711504503b89',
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

    processChunk(chunk) {
        this.parser.processchunk(chunk);
    }
}

module.exports = E2BManager;
