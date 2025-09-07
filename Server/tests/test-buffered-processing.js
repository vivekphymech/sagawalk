/**
 * Test script to validate the 10-second buffered processing behavior
 * 
 * This script simulates a stream of chunks arriving over time and validates that:
 * 1. Chunks are buffered for 10 seconds
 * 2. Processing starts after 10 seconds
 * 3. New chunks continue to be accumulated while processing
 * 4. No chunks are lost during the transition
 */

const BufferedChunkProcessor = require('../parser/BufferedChunkProcessor');

class BufferedProcessingTest {
    constructor() {
        this.testResults = [];
        this.simulationStart = null;
        
        // Track file/folder/shell operations
        this.fileOperations = [];
        this.folderOperations = [];
        this.shellOperations = [];
    }

    async runTest() {
        console.log('🧪 Testing Buffered Chunk Processing (10-second buffer)');
        console.log('='.repeat(70));
        
        // Create buffered processor
        const processor = new BufferedChunkProcessor(
            (filePath, content) => this.onFileContent(filePath, content),
            (command) => this.onShellCommand(command),
            (folderPath) => this.onFolderCreate(folderPath)
        );

        this.simulationStart = Date.now();
        console.log(`🚀 Starting simulation at ${new Date(this.simulationStart).toISOString()}`);
        
        // Simulate chunks arriving over time
        await this.simulateChunkStream(processor);
        
        // Wait for all processing to complete
        console.log('\n⏳ Waiting for all processing to complete...');
        await processor.waitForCompletion();
        
        // Stop the processor
        await processor.stop();
        
        // Analyze results
        this.analyzeResults(processor);
        
        return this.testResults.length === 0; // True if no failures
    }

    async simulateChunkStream(processor) {
        // Define test chunks that will arrive at different times
        const chunkSchedule = [
            // Early chunks (within first 10 seconds) - should be buffered
            { time: 1000, content: '<sagawalkArtifact type="folder" filePath="src"/>' },
            { time: 2500, content: '<sagawalkArtifact type="file" filePath="src/App.js">import React from "react";\n\nfunction App() {\n  return <div>Early Chunk 1</div>;\n}\n\nexport default App;</sagawalkArtifact>' },
            { time: 4000, content: 'Some plain text chunk that should be ignored' },
            { time: 5500, content: '<sagawalkArtifact type="folder" filePath="src/components"/>' },
            { time: 7000, content: '<sagawalkArtifact type="file" filePath="src/components/Button.js">export const Button = () => <button>Click me</button>;</sagawalkArtifact>' },
            { time: 8500, content: '<sagawalkArtifact type="shell">npm install react-router-dom</sagawalkArtifact>' },
            
            // Chunks that arrive after 10 seconds - should be processed immediately after buffering starts
            { time: 11000, content: '<sagawalkArtifact type="file" filePath="src/index.js">import React from "react";\nimport ReactDOM from "react-dom";\nimport App from "./App";\n\nReactDOM.render(<App />, document.getElementById("root"));</sagawalkArtifact>' },
            { time: 12500, content: '<sagawalkArtifact type="folder" filePath="public"/>' },
            { time: 14000, content: '<sagawalkArtifact type="file" filePath="public/index.html"><!DOCTYPE html><html><head><title>Test App</title></head><body><div id="root"></div></body></html></sagawalkArtifact>' },
            { time: 15500, content: '<sagawalkArtifact type="shell">npm start</sagawalkArtifact>' },
            
            // Final chunks - should be processed as they arrive
            { time: 17000, content: '<sagawalkArtifact type="file" filePath="package.json">{"name": "test-app", "version": "1.0.0"}</sagawalkArtifact>' },
            { time: 18500, content: '<sagawalkArtifact type="shell">echo "Setup complete"</sagawalkArtifact>' }
        ];

        console.log(`📦 Simulating ${chunkSchedule.length} chunks over ${Math.max(...chunkSchedule.map(c => c.time))/1000} seconds`);
        console.log('📊 Expected behavior:');
        console.log('  • 0-10s: Chunks buffered (no processing)');
        console.log('  • 10s+: Processing starts on buffered chunks + new chunks');
        console.log('');

        // Schedule all chunks
        const chunkPromises = chunkSchedule.map(({ time, content }) => {
            return new Promise((resolve) => {
                setTimeout(async () => {
                    const elapsedTime = Date.now() - this.simulationStart;
                    console.log(`📝 [${Math.round(elapsedTime/1000)}s] Sending chunk (${content.length} chars): ${content.substring(0, 50)}...`);
                    
                    await processor.addChunk(content);
                    resolve();
                }, time);
            });
        });

        // Wait for all chunks to be sent
        await Promise.all(chunkPromises);
        
        const totalTime = Date.now() - this.simulationStart;
        console.log(`\n✅ All chunks sent in ${Math.round(totalTime/1000)}s`);
    }

    onFileContent(filePath, content) {
        const elapsedTime = Date.now() - this.simulationStart;
        console.log(`📄 [${Math.round(elapsedTime/1000)}s] FILE: ${filePath} (${content.length} chars)`);
        
        this.fileOperations.push({
            timestamp: Date.now(),
            elapsedTime,
            filePath,
            contentLength: content.length
        });
    }

    onShellCommand(command) {
        const elapsedTime = Date.now() - this.simulationStart;
        console.log(`🔧 [${Math.round(elapsedTime/1000)}s] SHELL: ${command}`);
        
        this.shellOperations.push({
            timestamp: Date.now(),
            elapsedTime,
            command
        });
    }

    onFolderCreate(folderPath) {
        const elapsedTime = Date.now() - this.simulationStart;
        console.log(`📁 [${Math.round(elapsedTime/1000)}s] FOLDER: ${folderPath}`);
        
        this.folderOperations.push({
            timestamp: Date.now(),
            elapsedTime,
            folderPath
        });
    }

    analyzeResults(processor) {
        console.log('\n' + '='.repeat(70));
        console.log('📊 TEST ANALYSIS');
        console.log('='.repeat(70));
        
        const stats = processor.getStats();
        const totalOperations = this.fileOperations.length + this.folderOperations.length + this.shellOperations.length;
        
        console.log('\n📈 Processing Statistics:');
        console.log(`  • Total chunks received: ${stats.totalChunksReceived}`);
        console.log(`  • Total chunks processed: ${stats.chunksProcessed}`);
        console.log(`  • Buffer duration: ${Math.round(stats.bufferDuration/1000)}s`);
        console.log(`  • Processing duration: ${Math.round(stats.processingDuration/1000)}s`);
        console.log(`  • Average chunk size: ${stats.averageChunkSize} characters`);
        console.log(`  • Total buffer size: ${stats.totalBufferSize} characters`);
        
        console.log('\n🎯 Operations Executed:');
        console.log(`  • Files created: ${this.fileOperations.length}`);
        console.log(`  • Folders created: ${this.folderOperations.length}`);
        console.log(`  • Shell commands: ${this.shellOperations.length}`);
        console.log(`  • Total operations: ${totalOperations}`);
        
        // Validate 10-second buffer behavior
        console.log('\n✅ Validation Results:');
        
        // Check if processing started around 10 seconds
        const expectedBufferTime = 10000; // 10 seconds
        const bufferTimeDiff = Math.abs(stats.bufferDuration - expectedBufferTime);
        const bufferTimeOk = bufferTimeDiff < 1000; // Within 1 second tolerance
        
        console.log(`  • 10-second buffer timing: ${bufferTimeOk ? '✅ PASS' : '❌ FAIL'} (${Math.round(stats.bufferDuration/1000)}s actual vs 10s expected)`);
        if (!bufferTimeOk) {
            this.testResults.push(`Buffer timing failed: ${Math.round(stats.bufferDuration/1000)}s vs expected 10s`);
        }
        
        // Check that all chunks were processed
        const allChunksProcessed = stats.totalChunksReceived === stats.chunksProcessed;
        console.log(`  • All chunks processed: ${allChunksProcessed ? '✅ PASS' : '❌ FAIL'} (${stats.chunksProcessed}/${stats.totalChunksReceived})`);
        if (!allChunksProcessed) {
            this.testResults.push(`Not all chunks processed: ${stats.chunksProcessed}/${stats.totalChunksReceived}`);
        }
        
        // Check that operations started after 10 seconds
        const firstOperationTime = Math.min(
            ...this.fileOperations.map(op => op.elapsedTime),
            ...this.folderOperations.map(op => op.elapsedTime),
            ...this.shellOperations.map(op => op.elapsedTime)
        );
        
        const operationsStartedCorrectly = firstOperationTime >= (expectedBufferTime - 1000); // 1s tolerance
        console.log(`  • Operations started after buffer: ${operationsStartedCorrectly ? '✅ PASS' : '❌ FAIL'} (first operation at ${Math.round(firstOperationTime/1000)}s)`);
        if (!operationsStartedCorrectly) {
            this.testResults.push(`Operations started too early: ${Math.round(firstOperationTime/1000)}s vs expected ~10s`);
        }
        
        // Check expected operations were created
        const expectedFiles = ['src/App.js', 'src/components/Button.js', 'src/index.js', 'public/index.html', 'package.json'];
        const expectedFolders = ['src', 'src/components', 'public'];
        const expectedCommands = 3; // npm install, npm start, echo
        
        const filesOk = this.fileOperations.length === expectedFiles.length;
        const foldersOk = this.folderOperations.length === expectedFolders.length;
        const commandsOk = this.shellOperations.length === expectedCommands;
        
        console.log(`  • Expected files created: ${filesOk ? '✅ PASS' : '❌ FAIL'} (${this.fileOperations.length}/${expectedFiles.length})`);
        console.log(`  • Expected folders created: ${foldersOk ? '✅ PASS' : '❌ FAIL'} (${this.folderOperations.length}/${expectedFolders.length})`);
        console.log(`  • Expected commands executed: ${commandsOk ? '✅ PASS' : '❌ FAIL'} (${this.shellOperations.length}/${expectedCommands})`);
        
        if (!filesOk) this.testResults.push(`Wrong number of files: ${this.fileOperations.length}/${expectedFiles.length}`);
        if (!foldersOk) this.testResults.push(`Wrong number of folders: ${this.folderOperations.length}/${expectedFolders.length}`);
        if (!commandsOk) this.testResults.push(`Wrong number of commands: ${this.shellOperations.length}/${expectedCommands}`);
        
        // Final result
        console.log('\n🏁 TEST RESULT:');
        if (this.testResults.length === 0) {
            console.log('🎉 ALL TESTS PASSED! Buffered processing is working correctly.');
            console.log('\n✅ Validated behaviors:');
            console.log('  • 10-second buffer period respected');
            console.log('  • All chunks processed successfully');
            console.log('  • No chunks lost during transition');
            console.log('  • Processing started at correct time');
            console.log('  • Expected operations executed');
        } else {
            console.log('❌ SOME TESTS FAILED:');
            this.testResults.forEach(result => console.log(`  • ${result}`));
        }
    }
}

// Run the test if this script is executed directly
if (require.main === module) {
    async function runBufferedProcessingTest() {
        const test = new BufferedProcessingTest();
        
        try {
            const success = await test.runTest();
            process.exit(success ? 0 : 1);
        } catch (error) {
            console.error('\n❌ Test failed with error:', error);
            console.error('Stack trace:', error.stack);
            process.exit(1);
        }
    }
    
    runBufferedProcessingTest();
}

module.exports = { BufferedProcessingTest };
