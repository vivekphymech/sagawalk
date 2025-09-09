const E2BManager = require('../parser/e2binteg');

// Test configuration
const TEST_TIMEOUT = 30000; // 30 seconds timeout for tests
const USE_MOCK_E2B = process.env.USE_MOCK_E2B === 'true';

// Mock E2B Sandbox for testing
class MockSandbox {
    constructor() {
        this.id = `mock_${Date.now()}`;
        this.status = 'running';
        this.isOpen = true;
        this.filesystem = new MockFilesystem();
        this.commands = new MockCommands();
    }

    async close() {
        this.isOpen = false;
        console.log('[Mock] Sandbox closed');
    }

    static async create(templateId, options) {
        console.log(`[Mock] Creating sandbox with template: ${templateId}`);
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate creation delay
        return new MockSandbox();
    }
}

class MockFilesystem {
    constructor() {
        this.files = {};
    }

    async write(filePath, content) {
        console.log(`[Mock] Writing file: ${filePath}`);
        await new Promise(resolve => setTimeout(resolve, 10)); // Simulate I/O delay
        this.files[filePath] = content;
    }

    async read(filePath) {
        return this.files[filePath] || null;
    }

    getFiles() {
        return this.files;
    }
}

class MockCommands {
    constructor() {
        this.commandHistory = [];
    }

    async run(command, options = {}) {
        console.log(`[Mock] Running command: ${command}`);
        this.commandHistory.push({ command, options, timestamp: Date.now() });
        
        await new Promise(resolve => setTimeout(resolve, 50)); // Simulate execution delay
        
        // Mock different command responses
        let stdout = '';
        let stderr = '';
        let exitCode = 0;

        if (command.includes('mkdir')) {
            stdout = 'Directory created';
        } else if (command.includes('npm install')) {
            stdout = 'Dependencies installed';
        } else if (command.includes('expo start')) {
            // Mock Expo URL generation
            if (options.background && options.onStdout) {
                setTimeout(() => {
                    options.onStdout({ line: 'Starting development server...' });
                }, 100);
                setTimeout(() => {
                    options.onStdout({ line: 'Development server running on exp://u.expo.dev/mock-url-123' });
                }, 200);
            }
            stdout = 'Expo started';
        } else {
            stdout = `Command executed: ${command}`;
        }

        return { stdout, stderr, exitCode };
    }

    getHistory() {
        return this.commandHistory;
    }
}

// Override the E2B Sandbox if using mock
if (USE_MOCK_E2B) {
    const { Sandbox } = require('@e2b/code-interpreter');
    Object.assign(Sandbox, MockSandbox);
}

// Test utilities
function runTest(testName, testFn, timeout = TEST_TIMEOUT) {
    return new Promise(async (resolve) => {
        console.log(`\n=== Running ${testName} ===`);
        const timeoutId = setTimeout(() => {
            console.error(`❌ ${testName} FAILED: Test timed out after ${timeout}ms`);
            resolve(false);
        }, timeout);

        try {
            await testFn();
            clearTimeout(timeoutId);
            console.log(`✅ ${testName} PASSED`);
            resolve(true);
        } catch (error) {
            clearTimeout(timeoutId);
            console.error(`❌ ${testName} FAILED: ${error.message}`);
            console.error(error.stack);
            resolve(false);
        }
    });
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Test suite
async function runIntegrationTests() {
    console.log('=== E2B Manager Integration Tests ===');
    console.log(`Using ${USE_MOCK_E2B ? 'MOCK' : 'REAL'} E2B environment`);
    
    let passedTests = 0;
    let totalTests = 0;

    // Test 1: Basic E2B Manager Creation and Sandbox Startup
    totalTests++;
    if (await runTest('E2B Manager Creation and Sandbox Startup', async () => {
        const manager = new E2BManager();
        
        assert(manager.sandbox === null, 'Sandbox should be null initially');
        assert(manager.expoUrl === null, 'Expo URL should be null initially');
        
        await manager.startSandbox();
        
        assert(manager.sandbox !== null, 'Sandbox should be created');
        assert(manager.sandboxCreationTime > 0, 'Sandbox creation time should be recorded');
        
        await manager.stopSandbox();
        assert(manager.sandbox === null, 'Sandbox should be null after stopping');
    })) passedTests++;

    // Test 2: File Operations
    totalTests++;
    if (await runTest('File Write Operations', async () => {
        const manager = new E2BManager();
        await manager.startSandbox();
        
        const testContent = 'export const TestComponent = () => <div>Test</div>;';
        await manager.writeFile('TestComponent.tsx', testContent);
        
        // If using mock, verify the file was written
        if (USE_MOCK_E2B && manager.sandbox.filesystem.getFiles) {
            const files = manager.sandbox.filesystem.getFiles();
            assert(files['TestComponent.tsx'] === testContent, 'File content should match');
        }
        
        await manager.stopSandbox();
    })) passedTests++;

    // Test 3: Folder Creation
    totalTests++;
    if (await runTest('Folder Creation Operations', async () => {
        const manager = new E2BManager();
        await manager.startSandbox();
        
        await manager.createFolder('src/components');
        await manager.createFolder('src/utils');
        
        // Verify commands were executed (for mock)
        if (USE_MOCK_E2B && manager.sandbox.commands.getHistory) {
            const history = manager.sandbox.commands.getHistory();
            const mkdirCommands = history.filter(cmd => cmd.command.includes('mkdir'));
            assert(mkdirCommands.length >= 2, 'Should have executed mkdir commands');
        }
        
        await manager.stopSandbox();
    })) passedTests++;

    // Test 4: Shell Command Execution
    totalTests++;
    if (await runTest('Shell Command Execution', async () => {
        const manager = new E2BManager();
        await manager.startSandbox();
        
        const result = await manager.runCommand('echo "Hello World"');
        
        if (USE_MOCK_E2B) {
            assert(result && result.stdout, 'Command should return stdout');
            assert(result.exitCode === 0, 'Command should succeed');
        }
        
        await manager.stopSandbox();
    })) passedTests++;

    // Test 5: Chunk Processing
    totalTests++;
    if (await runTest('Chunk Processing Integration', async () => {
        const manager = new E2BManager();
        await manager.startSandbox();
        
        // Process a chunk that creates files and folders
        const chunk = `
        <sagawalkArtifact type="folder" filePath="src"/>
        <sagawalkArtifact type="file" filePath="src/App.js">
        import React from 'react';
        
        function App() {
            return <div>Hello World</div>;
        }
        
        export default App;
        </sagawalkArtifact>
        <sagawalkArtifact type="shell">npm install react</sagawalkArtifact>
        `;
        
        await manager.processChunk(chunk);
        
        // Verify operations were executed
        if (USE_MOCK_E2B) {
            const files = manager.sandbox.filesystem.getFiles();
            const history = manager.sandbox.commands.getHistory();
            
            assert(files['src/App.js'], 'App.js should be created');
            assert(files['src/App.js'].includes('Hello World'), 'File content should be correct');
            
            const mkdirCommands = history.filter(cmd => cmd.command.includes('mkdir'));
            const npmCommands = history.filter(cmd => cmd.command.includes('npm install'));
            
            assert(mkdirCommands.length > 0, 'Should have created folder');
            assert(npmCommands.length > 0, 'Should have run npm install');
        }
        
        await manager.stopSandbox();
    })) passedTests++;

    // Test 6: Expo URL Generation (Mock only, as real Expo takes too long)
    if (USE_MOCK_E2B) {
        totalTests++;
        if (await runTest('Expo URL Generation', async () => {
            const manager = new E2BManager();
            await manager.startSandbox();
            
            const urlPromise = manager.startExpoAndGetUrl();
            const url = await urlPromise;
            
            assert(url, 'Should receive Expo URL');
            assert(url.includes('exp://u.expo.dev/'), 'URL should be valid Expo format');
            assert(manager.getExpoUrl() === url, 'Stored URL should match returned URL');
            
            await manager.stopSandbox();
        })) passedTests++;
    }

    // Test 7: Error Handling - Sandbox Operations Without Sandbox
    totalTests++;
    if (await runTest('Error Handling - Operations Without Sandbox', async () => {
        const manager = new E2BManager();
        
        // These operations should handle the case when sandbox is not running
        await manager.writeFile('test.txt', 'content'); // Should not crash
        await manager.runCommand('echo test'); // Should not crash
        await manager.createFolder('testfolder'); // Should not crash
        
        // Sandbox should still be null
        assert(manager.sandbox === null, 'Sandbox should remain null');
    })) passedTests++;

    // Test 8: Multiple Sandbox Operations
    totalTests++;
    if (await runTest('Multiple Sandbox Operations Sequence', async () => {
        const manager = new E2BManager();
        await manager.startSandbox();
        
        // Create project structure
        await manager.createFolder('src');
        await manager.createFolder('src/components');
        await manager.createFolder('public');
        
        // Create files
        await manager.writeFile('package.json', '{"name": "test-app"}');
        await manager.writeFile('src/index.js', 'import React from "react";');
        await manager.writeFile('src/components/Header.js', 'export const Header = () => <h1>Header</h1>;');
        
        // Run commands
        await manager.runCommand('ls -la');
        if (!USE_MOCK_E2B) {
            await manager.runCommand('cat package.json');
        }
        
        // Verify state
        if (USE_MOCK_E2B) {
            const files = manager.sandbox.filesystem.getFiles();
            const history = manager.sandbox.commands.getHistory();
            
            assert(Object.keys(files).length >= 3, 'Should have created multiple files');
            assert(history.length >= 4, 'Should have executed multiple commands'); // 3 mkdir + 1 ls
        }
        
        await manager.stopSandbox();
    })) passedTests++;

    // Test 9: Sandbox Restart
    totalTests++;
    if (await runTest('Sandbox Restart Handling', async () => {
        const manager = new E2BManager();
        
        // Start first time
        await manager.startSandbox();
        const firstSandboxId = USE_MOCK_E2B ? manager.sandbox.id : 'real_sandbox';
        
        // Stop
        await manager.stopSandbox();
        assert(manager.sandbox === null, 'Sandbox should be null after stop');
        
        // Start again
        await manager.startSandbox();
        assert(manager.sandbox !== null, 'Sandbox should be created again');
        
        // Verify it's a new sandbox (for mock)
        if (USE_MOCK_E2B) {
            assert(manager.sandbox.id !== firstSandboxId, 'Should be a new sandbox instance');
        }
        
        await manager.stopSandbox();
    })) passedTests++;

    // Test 10: Large Content Processing
    totalTests++;
    if (await runTest('Large Content Processing', async () => {
        const manager = new E2BManager();
        await manager.startSandbox();
        
        // Create large content
        const largeContent = 'console.log("Large file");\n'.repeat(1000);
        const largeChunk = `<sagawalkArtifact type="file" filePath="large.js">${largeContent}</sagawalkArtifact>`;
        
        const startTime = Date.now();
        await manager.processChunk(largeChunk);
        const duration = Date.now() - startTime;
        
        console.log(`  Large content processed in ${duration}ms`);
        
        if (USE_MOCK_E2B) {
            const files = manager.sandbox.filesystem.getFiles();
            assert(files['large.js'] === largeContent, 'Large content should be preserved');
        }
        
        await manager.stopSandbox();
    })) passedTests++;

    // Summary
    console.log(`\n=== INTEGRATION TEST SUMMARY ===`);
    console.log(`Environment: ${USE_MOCK_E2B ? 'MOCK' : 'REAL'} E2B`);
    console.log(`Passed: ${passedTests}/${totalTests} tests`);
    console.log(`Success rate: ${((passedTests/totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
        console.log('🎉 All integration tests passed!');
    } else {
        console.log('❌ Some integration tests failed. Check the output above for details.');
    }

    return passedTests === totalTests;
}

// Run tests if this file is executed directly
if (require.main === module) {
    runIntegrationTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Integration test runner error:', error);
        process.exit(1);
    });
}

module.exports = { runIntegrationTests, MockSandbox, MockFilesystem, MockCommands };
