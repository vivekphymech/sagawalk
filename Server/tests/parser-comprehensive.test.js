const StreamingArtifactProcessor = require('../parser/parser');

// Test utilities and mocks
class TestCollector {
    constructor() {
        this.reset();
    }

    reset() {
        this.fileContentCalls = [];
        this.shellCommandCalls = [];
        this.folderCreateCalls = [];
        this.errors = [];
    }

    onFileContent(filePath, content) {
        this.fileContentCalls.push({ filePath, content });
    }

    onShellCommand(command) {
        this.shellCommandCalls.push({ command });
    }

    onFolderCreate(folderPath) {
        this.folderCreateCalls.push({ folderPath });
    }

    onError(error) {
        this.errors.push(error);
    }
}

// Test runner utility
function runTest(testName, testFn) {
    try {
        console.log(`\n=== Running ${testName} ===`);
        testFn();
        console.log(`✅ ${testName} PASSED`);
        return true;
    } catch (error) {
        console.error(`❌ ${testName} FAILED: ${error.message}`);
        console.error(error.stack);
        return false;
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Test suite
async function runAllTests() {
    const testCollector = new TestCollector();
    let passedTests = 0;
    let totalTests = 0;

    // Basic functionality tests
    totalTests++;
    if (runTest('Basic File Creation', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const xml = `<sagawalkArtifact type="file" filePath="test.txt">Hello World</sagawalkArtifact>`;
        await parser.processchunk(xml);

        assert(testCollector.fileContentCalls.length === 1, 'Expected 1 file content call');
        assert(testCollector.fileContentCalls[0].filePath === 'test.txt', 'Incorrect file path');
        assert(testCollector.fileContentCalls[0].content === 'Hello World', 'Incorrect content');
        assert(testCollector.shellCommandCalls.length === 0, 'Unexpected shell command calls');
        assert(testCollector.folderCreateCalls.length === 0, 'Unexpected folder create calls');
    })) passedTests++;

    totalTests++;
    if (runTest('Basic Shell Command', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const xml = `<sagawalkArtifact type="shell">npm install</sagawalkArtifact>`;
        await parser.processchunk(xml);

        assert(testCollector.shellCommandCalls.length === 1, 'Expected 1 shell command call');
        assert(testCollector.shellCommandCalls[0].command === 'npm install', 'Incorrect command');
        assert(testCollector.fileContentCalls.length === 0, 'Unexpected file content calls');
        assert(testCollector.folderCreateCalls.length === 0, 'Unexpected folder create calls');
    })) passedTests++;

    totalTests++;
    if (runTest('Basic Folder Creation', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const xml = `<sagawalkArtifact type="folder" filePath="src/components"/>`;
        await parser.processchunk(xml);

        assert(testCollector.folderCreateCalls.length === 1, 'Expected 1 folder create call');
        assert(testCollector.folderCreateCalls[0].folderPath === 'src/components', 'Incorrect folder path');
        assert(testCollector.fileContentCalls.length === 0, 'Unexpected file content calls');
        assert(testCollector.shellCommandCalls.length === 0, 'Unexpected shell command calls');
    })) passedTests++;

    // Multiple artifacts in single chunk
    totalTests++;
    if (runTest('Multiple Artifacts in Single Chunk', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const xml = `<sagawalkArtifact type="file" filePath="file1.txt">Content1</sagawalkArtifact><sagawalkArtifact type="shell">echo hello</sagawalkArtifact><sagawalkArtifact type="folder" filePath="testfolder"/>`;
        await parser.processchunk(xml);

        assert(testCollector.fileContentCalls.length === 1, 'Expected 1 file content call');
        assert(testCollector.shellCommandCalls.length === 1, 'Expected 1 shell command call');
        assert(testCollector.folderCreateCalls.length === 1, 'Expected 1 folder create call');
        
        assert(testCollector.fileContentCalls[0].filePath === 'file1.txt', 'Incorrect file path');
        assert(testCollector.fileContentCalls[0].content === 'Content1', 'Incorrect content');
        assert(testCollector.shellCommandCalls[0].command === 'echo hello', 'Incorrect command');
        assert(testCollector.folderCreateCalls[0].folderPath === 'testfolder', 'Incorrect folder path');
    })) passedTests++;

    // Streaming simulation (partial chunks)
    totalTests++;
    if (runTest('Streaming Chunks (Partial XML)', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        // Simulate streaming by sending partial chunks
        await parser.processchunk('<sagawalkArtifact type="file" ');
        assert(testCollector.fileContentCalls.length === 0, 'Should not process incomplete artifact');

        await parser.processchunk('filePath="test.txt">Hello ');
        assert(testCollector.fileContentCalls.length === 0, 'Should not process incomplete artifact');

        await parser.processchunk('World</sagawalkArtifact>');
        assert(testCollector.fileContentCalls.length === 1, 'Should process complete artifact');
        assert(testCollector.fileContentCalls[0].content === 'Hello World', 'Incorrect merged content');
    })) passedTests++;

    // Edge cases
    totalTests++;
    if (runTest('Empty Content File', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const xml = `<sagawalkArtifact type="file" filePath="empty.txt"></sagawalkArtifact>`;
        await parser.processchunk(xml);

        assert(testCollector.fileContentCalls.length === 1, 'Expected 1 file content call');
        assert(testCollector.fileContentCalls[0].content === '', 'Expected empty content');
    })) passedTests++;

    totalTests++;
    if (runTest('Special Characters in Content', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const specialContent = 'console.log("Hello & goodbye"); const x = 5 < 10;';
        const xml = `<sagawalkArtifact type="file" filePath="special.js">${specialContent}</sagawalkArtifact>`;
        await parser.processchunk(xml);

        assert(testCollector.fileContentCalls.length === 1, 'Expected 1 file content call');
        assert(testCollector.fileContentCalls[0].content === specialContent, 'Special characters not preserved');
    })) passedTests++;

    totalTests++;
    if (runTest('Malformed XML Handling', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        // Malformed XML should be ignored without crashing
        const malformedXml = `<sagawalkArtifact type="file" filePath="test.txt">Unclosed tag`;
        await parser.processchunk(malformedXml);

        // Should not process anything for malformed XML
        assert(testCollector.fileContentCalls.length === 0, 'Should not process malformed XML');

        // Add valid XML after malformed to ensure parser still works
        const validXml = `<sagawalkArtifact type="shell">echo valid</sagawalkArtifact>`;
        await parser.processchunk(validXml);

        assert(testCollector.shellCommandCalls.length === 1, 'Should process valid XML after malformed');
        assert(testCollector.shellCommandCalls[0].command === 'echo valid', 'Incorrect command');
    })) passedTests++;

    totalTests++;
    if (runTest('Mixed Content with Text Outside Artifacts', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const mixedContent = `
        This is some regular text that should be ignored.
        <sagawalkArtifact type="file" filePath="app.js">const app = require('express')();</sagawalkArtifact>
        More text to ignore.
        <sagawalkArtifact type="shell">npm test</sagawalkArtifact>
        Even more text.
        `;
        
        await parser.processchunk(mixedContent);

        assert(testCollector.fileContentCalls.length === 1, 'Expected 1 file content call');
        assert(testCollector.shellCommandCalls.length === 1, 'Expected 1 shell command call');
        assert(testCollector.fileContentCalls[0].filePath === 'app.js', 'Incorrect file path');
        assert(testCollector.shellCommandCalls[0].command === 'npm test', 'Incorrect command');
    })) passedTests++;

    totalTests++;
    if (runTest('Self-Closing Folder Tag', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const xml = `<sagawalkArtifact type="folder" filePath="components" />`;
        await parser.processchunk(xml);

        assert(testCollector.folderCreateCalls.length === 1, 'Expected 1 folder create call');
        assert(testCollector.folderCreateCalls[0].folderPath === 'components', 'Incorrect folder path');
    })) passedTests++;

    totalTests++;
    if (runTest('Long File Content', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const longContent = 'A'.repeat(10000); // 10KB of content
        const xml = `<sagawalkArtifact type="file" filePath="large.txt">${longContent}</sagawalkArtifact>`;
        await parser.processchunk(xml);

        assert(testCollector.fileContentCalls.length === 1, 'Expected 1 file content call');
        assert(testCollector.fileContentCalls[0].content.length === 10000, 'Content length mismatch');
        assert(testCollector.fileContentCalls[0].content === longContent, 'Content mismatch');
    })) passedTests++;

    totalTests++;
    if (runTest('Complex File Path', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const complexPath = 'src/components/ui/forms/LoginForm.tsx';
        const xml = `<sagawalkArtifact type="file" filePath="${complexPath}">export const LoginForm = () => {};</sagawalkArtifact>`;
        await parser.processchunk(xml);

        assert(testCollector.fileContentCalls.length === 1, 'Expected 1 file content call');
        assert(testCollector.fileContentCalls[0].filePath === complexPath, 'Complex path not preserved');
    })) passedTests++;

    totalTests++;
    if (runTest('Unknown Artifact Type', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const xml = `<sagawalkArtifact type="unknown" filePath="test">content</sagawalkArtifact>`;
        await parser.processchunk(xml);

        // Should ignore unknown types without crashing
        assert(testCollector.fileContentCalls.length === 0, 'Should ignore unknown type');
        assert(testCollector.shellCommandCalls.length === 0, 'Should ignore unknown type');
        assert(testCollector.folderCreateCalls.length === 0, 'Should ignore unknown type');
    })) passedTests++;

    // Performance test
    totalTests++;
    if (runTest('Performance Test - Many Small Artifacts', async () => {
        testCollector.reset();
        const parser = new StreamingArtifactProcessor(
            (filePath, content) => testCollector.onFileContent(filePath, content),
            (command) => testCollector.onShellCommand(command),
            (folderPath) => testCollector.onFolderCreate(folderPath)
        );

        const startTime = Date.now();
        let xml = '';
        
        // Create 1000 small artifacts
        for (let i = 0; i < 1000; i++) {
            xml += `<sagawalkArtifact type="file" filePath="file${i}.txt">Content ${i}</sagawalkArtifact>`;
        }
        
        await parser.processchunk(xml);
        const duration = Date.now() - startTime;
        
        assert(testCollector.fileContentCalls.length === 1000, 'Expected 1000 file content calls');
        assert(duration < 5000, `Performance test took too long: ${duration}ms`); // Should complete within 5 seconds
        console.log(`  Performance: Processed 1000 artifacts in ${duration}ms`);
    })) passedTests++;

    // Summary
    console.log(`\n=== TEST SUMMARY ===`);
    console.log(`Passed: ${passedTests}/${totalTests} tests`);
    console.log(`Success rate: ${((passedTests/totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
        console.log('🎉 All tests passed!');
    } else {
        console.log('❌ Some tests failed. Check the output above for details.');
    }

    return passedTests === totalTests;
}

// Run tests if this file is executed directly
if (require.main === module) {
    runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Test runner error:', error);
        process.exit(1);
    });
}

module.exports = { runAllTests, TestCollector };
