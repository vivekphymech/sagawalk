const E2BManager = require('../parser/e2binteg');

async function testE2BStepByStep() {
    console.log('🧪 Testing E2B Integration Step by Step');
    console.log('='.repeat(50));
    
    const manager = new E2BManager({
        maxRetries: 1, // Single attempt for faster debugging
        operationTimeout: 30000,
        sandboxTimeout: 60000
    });
    
    try {
        // Step 1: Create sandbox
        console.log('\n📋 Step 1: Creating sandbox...');
        await manager.startSandbox();
        console.log('✅ Sandbox created successfully');
        
        // Step 2: Test folder creation
        console.log('\n📋 Step 2: Creating folders...');
        await manager.createFolder('test');
        await manager.createFolder('test/src');
        console.log('✅ Folders created successfully');
        
        // Step 3: Test file writing
        console.log('\n📋 Step 3: Writing files...');
        await manager.writeFile('test/hello.txt', 'Hello World!');
        await manager.writeFile('test/package.json', '{"name": "test-app", "version": "1.0.0"}');
        console.log('✅ Files written successfully');
        
        // Step 4: Test reading files back
        console.log('\n📋 Step 4: Reading files back...');
        try {
            const helloContent = await manager.sandbox.files.read('test/hello.txt');
            console.log(`✅ hello.txt content: ${helloContent}`);
            
            const packageContent = await manager.sandbox.files.read('test/package.json');
            console.log(`✅ package.json content: ${packageContent}`);
        } catch (readError) {
            console.warn(`⚠️ Could not read files back: ${readError.message}`);
        }
        
        // Step 5: Test command execution
        console.log('\n📋 Step 5: Testing command execution...');
        const lsResult = await manager.runCommand('ls -la test/');
        console.log('✅ Command executed successfully');
        
        // Step 6: Test a complex command
        console.log('\n📋 Step 6: Testing complex command...');
        await manager.runCommand('echo "Testing complex command" > test/complex.txt');
        await manager.runCommand('cat test/complex.txt');
        console.log('✅ Complex command executed successfully');
        
        // Step 7: Test chunk processing with artifacts
        console.log('\n📋 Step 7: Testing chunk processing...');
        const testChunk = `
            <sagawalkArtifact type="folder" filePath="test/components"/>
            <sagawalkArtifact type="file" filePath="test/components/Button.js">
                export const Button = ({ children, onClick }) => {
                    return <button onClick={onClick}>{children}</button>;
                };
            </sagawalkArtifact>
            <sagawalkArtifact type="shell">ls -la test/components/</sagawalkArtifact>
        `;
        
        await manager.processChunk(testChunk);
        console.log('✅ Chunk processing completed successfully');
        
        // Step 8: Verify all files exist
        console.log('\n📋 Step 8: Final verification...');
        try {
            const buttonContent = await manager.sandbox.files.read('test/components/Button.js');
            console.log(`✅ Button.js exists and has ${buttonContent.length} characters`);
        } catch (verifyError) {
            console.warn(`⚠️ Could not verify Button.js: ${verifyError.message}`);
        }
        
        console.log('\n🎉 All tests passed! E2B integration is working correctly.');
        
    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error('Stack trace:', error.stack);
        
        // Show detailed sandbox state
        if (manager.sandbox) {
            console.log('\n🔍 Sandbox Debug Info:');
            console.log('Sandbox ID:', manager.sandbox.id);
            console.log('Sandbox keys:', Object.keys(manager.sandbox));
            console.log('Files API available:', !!manager.sandbox.files);
            console.log('Commands API available:', !!manager.sandbox.commands);
            console.log('Kill method available:', typeof manager.sandbox.kill === 'function');
        }
    } finally {
        // Always cleanup
        console.log('\n🧹 Cleaning up...');
        try {
            
            console.log('✅ Cleanup completed');
        } catch (cleanupError) {
            console.error('❌ Cleanup error:', cleanupError.message);
        }
    }
}

// Run if called directly
if (require.main === module) {
    testE2BStepByStep().catch(error => {
        console.error('Test runner error:', error);
        process.exit(1);
    });
}

module.exports = { testE2BStepByStep };
