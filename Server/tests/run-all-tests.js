#!/usr/bin/env node

const path = require('path');
const fs = require('fs');

// Configuration
const USE_MOCK_E2B = process.env.USE_MOCK_E2B !== 'false'; // Default to true for safety
const VERBOSE = process.env.VERBOSE === 'true';
const TEST_TIMEOUT = parseInt(process.env.TEST_TIMEOUT) || 60000; // 60 seconds

console.log('='.repeat(60));
console.log('🧪 Running All Tests for The App Builder');
console.log('='.repeat(60));
console.log(`Environment: ${USE_MOCK_E2B ? 'MOCK' : 'REAL'} E2B`);
console.log(`Timeout: ${TEST_TIMEOUT}ms`);
console.log(`Verbose: ${VERBOSE}`);
console.log('='.repeat(60));

// Set environment variables
process.env.USE_MOCK_E2B = USE_MOCK_E2B.toString();

async function runTest(testName, testModule, testRunner) {
    console.log(`\n📋 Running ${testName}...`);
    const startTime = Date.now();
    
    try {
        const success = await testRunner();
        const duration = Date.now() - startTime;
        
        if (success) {
            console.log(`✅ ${testName} completed successfully in ${duration}ms`);
            return { name: testName, success: true, duration, error: null };
        } else {
            console.log(`❌ ${testName} failed in ${duration}ms`);
            return { name: testName, success: false, duration, error: 'Test assertions failed' };
        }
    } catch (error) {
        const duration = Date.now() - startTime;
        console.error(`💥 ${testName} crashed in ${duration}ms:`, error.message);
        if (VERBOSE) {
            console.error(error.stack);
        }
        return { name: testName, success: false, duration, error: error.message };
    }
}

async function runAllTests() {
    const results = [];
    const overallStartTime = Date.now();

    // Test 1: Parser Unit Tests
    try {
        const { runAllTests: runParserTests } = require('./parser-comprehensive.test.js');
        const result = await runTest('Parser Unit Tests', 'parser-comprehensive.test.js', runParserTests);
        results.push(result);
    } catch (error) {
        console.error('❌ Failed to load parser tests:', error.message);
        results.push({ name: 'Parser Unit Tests', success: false, duration: 0, error: `Failed to load: ${error.message}` });
    }

    // Test 2: E2B Integration Tests
    try {
        const { runIntegrationTests } = require('./e2b-integration.test.js');
        const result = await runTest('E2B Integration Tests', 'e2b-integration.test.js', runIntegrationTests);
        results.push(result);
    } catch (error) {
        console.error('❌ Failed to load E2B integration tests:', error.message);
        results.push({ name: 'E2B Integration Tests', success: false, duration: 0, error: `Failed to load: ${error.message}` });
    }

    // Test 3: Complete System Test
    try {
        const { testCompleteSystem } = require('./test-complete-system.js');
        const result = await runTest('Complete System Test', 'test-complete-system.js', testCompleteSystem);
        results.push(result);
    } catch (error) {
        console.error('❌ Failed to load complete system test:', error.message);
        results.push({ name: 'Complete System Test', success: false, duration: 0, error: `Failed to load: ${error.message}` });
    }

    // Test 4: File Writing Integrity Diagnostics
    try {
        const { runFileWritingIntegrityTest } = require('./file-writing-integrity.test.js');
        const result = await runTest('File Writing Integrity', 'file-writing-integrity.test.js', runFileWritingIntegrityTest);
        results.push(result);
    } catch (error) {
        console.error('❌ Failed to load File Writing Integrity test:', error.message);
        results.push({ name: 'File Writing Integrity', success: false, duration: 0, error: `Failed to load: ${error.message}` });
    }

    // Test 4: Run existing parser test for backward compatibility
    try {
        console.log('\n📋 Running Legacy Parser Test...');
        const startTime = Date.now();
        
        // Import and run the original parser test
        require('../parser/parsertest.js');
        
        const duration = Date.now() - startTime;
        console.log(`✅ Legacy Parser Test completed in ${duration}ms`);
        results.push({ name: 'Legacy Parser Test', success: true, duration, error: null });
    } catch (error) {
        const duration = Date.now() - startTime;
        console.error(`❌ Legacy Parser Test failed:`, error.message);
        results.push({ name: 'Legacy Parser Test', success: false, duration, error: error.message });
    }

    // Generate summary
    const overallDuration = Date.now() - overallStartTime;
    const successfulTests = results.filter(r => r.success).length;
    const totalTests = results.length;
    const successRate = ((successfulTests / totalTests) * 100).toFixed(1);

    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(60));
    
    results.forEach(result => {
        const status = result.success ? '✅' : '❌';
        const duration = `${result.duration}ms`;
        const error = result.error ? ` (${result.error})` : '';
        console.log(`${status} ${result.name.padEnd(25)} ${duration.padStart(10)}${error}`);
    });
    
    console.log('-'.repeat(60));
    console.log(`📈 Success Rate: ${successRate}% (${successfulTests}/${totalTests} tests passed)`);
    console.log(`⏱️  Total Duration: ${overallDuration}ms`);
    console.log(`🔧 Environment: ${USE_MOCK_E2B ? 'MOCK' : 'REAL'} E2B`);
    
    if (successfulTests === totalTests) {
        console.log('\n🎉 All tests passed! Your code is ready for deployment.');
        return true;
    } else {
        console.log(`\n💔 ${totalTests - successfulTests} test(s) failed. Please check the errors above.`);
        
        if (!USE_MOCK_E2B) {
            console.log('\n💡 Tip: Set USE_MOCK_E2B=true to run tests with mock E2B environment for faster testing.');
        }
        
        return false;
    }
}

// Command line interface
if (require.main === module) {
    // Handle command line arguments
    const args = process.argv.slice(2);
    
    if (args.includes('--help') || args.includes('-h')) {
        console.log(`\nUsage: node run-all-tests.js [options]\n\nOptions:\n  --mock-e2b       Use mock E2B environment (default: true)\n  --real-e2b       Use real E2B environment\n  --verbose        Show detailed error messages\n  --timeout=<ms>   Set test timeout (default: 60000ms)\n  --help, -h       Show this help message\n\nEnvironment Variables:\n  USE_MOCK_E2B     'true' or 'false' (default: true)\n  VERBOSE          'true' or 'false' (default: false)\n  TEST_TIMEOUT     Timeout in milliseconds (default: 60000)\n\nExamples:\n  node run-all-tests.js                    # Run with mock E2B (safe)\n  node run-all-tests.js --real-e2b         # Run with real E2B (requires API key)\n  node run-all-tests.js --verbose          # Show detailed error messages\n  USE_MOCK_E2B=false node run-all-tests.js # Run with real E2B using env var\n`);
        process.exit(0);
    }
    
    if (args.includes('--real-e2b')) {
        process.env.USE_MOCK_E2B = 'false';
        console.log('🚨 Using REAL E2B environment - make sure you have valid API credentials!');
    }
    
    if (args.includes('--verbose')) {
        process.env.VERBOSE = 'true';
    }
    
    const timeoutArg = args.find(arg => arg.startsWith('--timeout='));
    if (timeoutArg) {
        process.env.TEST_TIMEOUT = timeoutArg.split('=')[1];
    }
    
    // Run the tests
    runAllTests()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Test runner crashed:', error);
            process.exit(2);
        });
