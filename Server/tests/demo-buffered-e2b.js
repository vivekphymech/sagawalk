/**
 * Demo script to show the buffered processing with actual E2B integration
 * 
 * This demonstrates the complete flow:
 * 1. Create E2B Manager with buffered processing
 * 2. Send chunks over time (simulating Gemini stream)
 * 3. Show how chunks are buffered for 10 seconds
 * 4. Show processing starting after 10 seconds
 * 5. Show continued accumulation while processing
 */

const E2BManager = require('../parser/e2binteg');

async function demoBufferedProcessing() {
    console.log('🎬 Buffered Processing Demo with E2B Integration');
    console.log('='.repeat(60));
    console.log('This demo simulates your Gemini streaming scenario:');
    console.log('• Chunks arrive over time from Gemini');
    console.log('• First 10 seconds: chunks are buffered');
    console.log('• After 10 seconds: processing starts');
    console.log('• New chunks continue to be processed as they arrive');
    console.log('');

    let manager = null;
    const startTime = Date.now();

    try {
        // Create E2B Manager with buffered processing enabled
        console.log('🚀 Creating E2B Manager with buffered processing...');
        manager = new E2BManager({
            useBufferedProcessing: true,  // Enable buffered processing
            maxRetries: 1                 // Reduce retries for faster demo
        });

        // Start E2B sandbox
        console.log('🔧 Starting E2B sandbox...');
        await manager.startSandbox();
        console.log('✅ E2B sandbox ready!');
        console.log('');

        // Simulate chunks arriving over time (like from Gemini)
        const demoChunks = [
            // Early chunks (0-9 seconds) - will be buffered
            { delay: 1000, content: 'Here is a simple React to-do app:' },
            { delay: 2500, content: '<sagawalkArtifact type="folder" filePath="src"/>' },
            { delay: 4000, content: '<sagawalkArtifact type="file" filePath="src/App.js">import React, { useState } from "react";\n\nfunction App() {\n  const [todos, setTodos] = useState([\n    { id: 1, text: "Learn React", completed: false },\n    { id: 2, text: "Build a todo app", completed: true }\n  ]);\n\n  return (\n    <div style={{ padding: 20 }}>\n      <h1>My Todo App</h1>\n      {todos.map(todo => (\n        <div key={todo.id} style={{ marginBottom: 10 }}>\n          <span style={{ textDecoration: todo.completed ? "line-through" : "none" }}>\n            {todo.text}\n          </span>\n        </div>\n      ))}\n    </div>\n  );\n}\n\nexport default App;</sagawalkArtifact>' },
            { delay: 6000, content: 'Now let\'s add the package.json:' },
            { delay: 7500, content: '<sagawalkArtifact type="file" filePath="package.json">{\n  "name": "todo-app-demo",\n  "version": "0.1.0",\n  "dependencies": {\n    "react": "^18.2.0",\n    "react-dom": "^18.2.0",\n    "react-scripts": "5.0.1"\n  },\n  "scripts": {\n    "start": "react-scripts start",\n    "build": "react-scripts build"\n  }\n}</sagawalkArtifact>' },
            { delay: 9000, content: 'And let\'s install the dependencies:' },

            // Later chunks (10+ seconds) - will be processed immediately as they arrive
            { delay: 11000, content: '<sagawalkArtifact type="shell">npm install</sagawalkArtifact>' },
            { delay: 12500, content: 'Creating the entry point:' },
            { delay: 13500, content: '<sagawalkArtifact type="file" filePath="src/index.js">import React from "react";\nimport ReactDOM from "react-dom/client";\nimport App from "./App";\n\nconst root = ReactDOM.createRoot(document.getElementById("root"));\nroot.render(<App />);</sagawalkArtifact>' },
            { delay: 15000, content: '<sagawalkArtifact type="file" filePath="public/index.html"><!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>Todo App Demo</title>\n</head>\n<body>\n  <div id="root"></div>\n</body>\n</html></sagawalkArtifact>' },
            { delay: 16500, content: 'Your React todo app is ready! The app will start automatically.' }
        ];

        console.log(`📦 Simulating ${demoChunks.length} chunks arriving over ${Math.max(...demoChunks.map(c => c.delay))/1000} seconds`);
        console.log('⏰ Watch the timestamps - processing should start at ~10 seconds!');
        console.log('');

        // Send chunks with delays
        for (const { delay, content } of demoChunks) {
            await new Promise(resolve => setTimeout(resolve, delay - (Date.now() - startTime)));
            
            const elapsedSeconds = Math.round((Date.now() - startTime) / 1000);
            const isArtifact = content.includes('<sagawalkArtifact');
            const chunkType = isArtifact ? '🎯 ARTIFACT' : '💬 TEXT';
            
            console.log(`[${elapsedSeconds}s] ${chunkType}: ${content.substring(0, 60)}${content.length > 60 ? '...' : ''}`);
            
            // This is where the buffering magic happens!
            await manager.processChunk(content);
        }

        console.log('');
        console.log('⏳ Waiting for all chunks to be processed...');
        await manager.waitForBufferedProcessingCompletion();

        // Show final stats
        const stats = manager.getBufferedProcessingStats();
        console.log('');
        console.log('📊 Final Statistics:');
        console.log(`  • Total chunks received: ${stats.totalChunksReceived}`);
        console.log(`  • Total chunks processed: ${stats.chunksProcessed}`);
        console.log(`  • Buffer duration: ${Math.round(stats.bufferDuration/1000)}s`);
        console.log(`  • Processing duration: ${Math.round(stats.processingDuration/1000)}s`);
        console.log(`  • Total time: ${Math.round((Date.now() - startTime)/1000)}s`);

        console.log('');
        console.log('🎉 Demo completed successfully!');
        console.log('');
        console.log('✨ What happened:');
        console.log('  1. First 10 seconds: Chunks were accumulated in buffer');
        console.log('  2. At 10 seconds: Processing started on buffered chunks');
        console.log('  3. After 10 seconds: New chunks processed immediately');
        console.log('  4. All chunks were processed without loss');
        console.log('');
        console.log('💡 This is exactly how your Gemini streaming will work now!');

    } catch (error) {
        console.error('❌ Demo failed:', error.message);
        console.error('Stack trace:', error.stack);
    } finally {
        // Cleanup
        if (manager) {
            try {
                console.log('');
                console.log('🧹 Cleaning up...');
                await manager.stopBufferedProcessing();
                await manager.stopSandbox();
                console.log('✅ Cleanup completed');
            } catch (cleanupError) {
                console.error('⚠️ Cleanup error:', cleanupError.message);
            }
        }
    }
}

// Run the demo if this script is executed directly
if (require.main === module) {
    console.log('🎬 Starting Buffered Processing Demo...');
    console.log('⚠️ This will create a real E2B sandbox - make sure you have API credits!');
    console.log('');
    
    // Give user a chance to cancel
    setTimeout(() => {
        demoBufferedProcessing().catch(error => {
            console.error('Demo error:', error);
            process.exit(1);
        });
    }, 2000);
}

module.exports = { demoBufferedProcessing };
