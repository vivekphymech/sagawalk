/**
 * Test script to demonstrate the ChunkValidator integration with E2B Manager
 */

const ChunkValidator = require('./chunk_validator');

// Test scenarios
const testChunks = [
    {
        name: "Valid complete artifact",
        chunk: `<sagawalkArtifact type="file" filePath="App.tsx">
import React from 'react';
const App = () => <div>Hello World</div>;
export default App;
</sagawalkArtifact>`
    },
    {
        name: "Invalid incomplete useState",
        chunk: `<sagawalkArtifact type="file" filePath="Component.tsx">
import React from 'react';
const Component = () => {
    const [state, setState] = useState
</sagawalkArtifact>`
    },
    {
        name: "Invalid missing closing tag",
        chunk: `<sagawalkArtifact type="file" filePath="Button.tsx">
import React from 'react';
const Button = () => <button>Click me</button>;`
    },
    {
        name: "Valid self-closing artifact",
        chunk: `<sagawalkArtifact type="folder" filePath="src/components" />`
    },
    {
        name: "Plain text (no artifacts)",
        chunk: "This is just plain text without any artifacts"
    },
    {
        name: "Invalid incomplete import",
        chunk: `<sagawalkArtifact type="file" filePath="utils.ts">
import
</sagawalkArtifact>`
    }
];

console.log('🧪 Testing ChunkValidator Integration\n');
console.log('='.repeat(60));

testChunks.forEach((test, index) => {
    console.log(`\n${index + 1}. Testing: ${test.name}`);
    console.log('-'.repeat(50));
    
    // This simulates what happens in E2BManager.processChunk()
    const validation = ChunkValidator.logChunkAnalysis(test.chunk);
    
    if (!validation.valid) {
        console.log(`⚠️  Attempting to fix chunk...`);
        const fixedChunk = ChunkValidator.fixIncompleteChunk(test.chunk);
        
        if (fixedChunk !== test.chunk) {
            console.log(`✅ Chunk was modified by fix attempt`);
            console.log(`🔍 Revalidating fixed chunk...`);
            const revalidation = ChunkValidator.validateChunk(fixedChunk);
            console.log(`Fixed chunk valid: ${revalidation.valid ? '✅' : '❌'}`);
        } else {
            console.log(`⚠️  No automatic fix available`);
        }
    }
    
    console.log(''); // Empty line for separation
});

console.log('\n' + '='.repeat(60));
console.log('✅ ChunkValidator integration test completed!');
console.log('\nThis demonstrates how the E2B Manager will now:');
console.log('1. Validate each chunk before processing');
console.log('2. Attempt to fix common issues automatically');
console.log('3. Provide detailed logging for debugging');
console.log('4. Continue processing even with invalid chunks (with warnings)');
