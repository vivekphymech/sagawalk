require('dotenv').config();
const artDirector = require('../RichUIPrompts/artDirector.js');

async function runTest() {
    console.log('Starting Art Director test...');
    const result = await artDirector.getDesignSystem('A beautiful workout tracker and water intake logger');
    if (!result) {
        console.error('Test failed: no result from getDesignSystem');
        return;
    }
    console.log('\n--- TOKENS CODE ---');
    console.log(result.tokensCode);
    console.log('\n--- USAGE RULES ---');
    console.log(result.usageRules);
    console.log('\n--- COMPONENTS SAMPLE ---');
    console.log(result.componentsCode.substring(0, 500) + '...\n');
}

runTest().catch(err => console.error('Error running test:', err));
