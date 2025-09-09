const { Sandbox } = require('@e2b/code-interpreter'); // Import the Sandbox class
require('dotenv/config'); // Load environment variables from .env file

async function testDockerfileCommands() {
  let sandbox;
  try {
    // 1. Create a sandbox instance with your desired template
    //    Make sure '0vske8kchnd5594wwmnk' is a valid E2B template.
    //    If you created a custom template from your Dockerfile, use its ID here.
    sandbox = await Sandbox.create({
      template: '0vske8kchnd5594wwmnk',
      apiKey: 'e2b_b618dd7a006f9359fd14ac1515d466eb7d9b6ef6', // Get API key from environment variable
    });
    console.log('✅ Sandbox started');

    // 2. Test each RUN command individually and verify its success

    // Test RUN apt-get update && apt-get install -y curl git && apt-get clean && rm -rf /var/lib/apt/lists
    console.log('--- Testing apt-get update and install curl/git ---');
    let { stdout, stderr } = await sandbox.commands.run(
      'apt-get update && apt-get install -y curl git && apt-get clean && rm -rf /var/lib/apt/lists'
    );
    console.log('STDOUT:', stdout);
    console.error('STDERR:', stderr);
    if (stderr) {
      throw new Error(`apt-get command failed with error: ${stderr}`);
    }
    console.log('✅ apt-get commands executed successfully.');

    // Test for node availability (you already have node:21-slim as base image)
    console.log('--- Testing Node.js availability and version ---');
    ({ stdout, stderr } = await sandbox.commands.run('node -v'));
    console.log('Node.js Version:', stdout.trim());
    if (stderr || !stdout.includes('v21.')) {
        throw new Error(`Node.js version check failed. Output: ${stdout}, Error: ${stderr}`);
    }
    console.log('✅ Node.js v21 is available.');

    // Test for npm availability
    console.log('--- Testing npm availability and version ---');
    ({ stdout, stderr } = await sandbox.commands.run('npm -v'));
    console.log('npm Version:', stdout.trim());
    if (stderr || !stdout) {
        throw new Error(`npm version check failed. Output: ${stdout}, Error: ${stderr}`);
    }
    console.log('✅ npm is available.');

    // Test RUN npx --yes create-expo-app@latest . --template blank --no-install
    console.log('--- Testing create-expo-app ---');
    ({ stdout, stderr } = await sandbox.commands.run(
      'npx --yes create-expo-app@latest . --template blank --no-install'
    ));
    console.log('STDOUT:', stdout);
    console.error('STDERR:', stderr);
    if (stderr) {
      throw new Error(`create-expo-app failed with error: ${stderr}`);
    }
    console.log('✅ create-expo-app executed successfully.');

    // Verify Expo app structure (optional but recommended)
    console.log('--- Verifying Expo app structure ---');
    ({ stdout, stderr } = await sandbox.commands.run('ls -F'));
    console.log('Current directory listing:', stdout);
    if (!stdout.includes('App.js') && !stdout.includes('package.json')) {
      throw new Error('Expo app files not found after creation.');
    }
    console.log('✅ Expo app structure verified.');


    // Test RUN npm install
    console.log('--- Testing npm install ---');
    ({ stdout, stderr } = await sandbox.commands.run('npm install'));
    console.log('STDOUT:', stdout);
    console.error('STDERR:', stderr);
    if (stderr && !stderr.includes('npm WARN')) { // npm might issue warnings, but actual errors are critical
      throw new Error(`npm install failed with error: ${stderr}`);
    }
    console.log('✅ npm install executed successfully.');

    // Test RUN npx --yes expo install @react-navigation/native@6.1.17 react-native-screens@3.31.1 react-native-safe-area-context@4.10.1 @react-navigation/native-stack@6.9.26
    console.log('--- Testing expo install ---');
    ({ stdout, stderr } = await sandbox.commands.run(
      'npx --yes expo install @react-navigation/native@6.1.17 react-native-screens@3.31.1 react-native-safe-area-context@4.10.1 @react-navigation/native-stack@6.9.26'
    ));
    console.log('STDOUT:', stdout);
    console.error('STDERR:', stderr);
    if (stderr) {
      throw new Error(`expo install failed with error: ${stderr}`);
    }
    console.log('✅ expo install executed successfully.');


    console.log('--- Verifying installed packages ---');
    ({ stdout, stderr } = await sandbox.commands.run('ls node_modules/@react-navigation/native'));
    console.log('Verifying @react-navigation/native:', stdout);
    if (!stdout.includes('package.json')) {
      throw new Error('@react-navigation/native not found in node_modules.');
    }
    console.log('✅ @react-navigation/native verification successful.');

    console.log('--- Listing files in /home/user and root directory ---');
    const filesHome = await sandbox.files.list('/home/user');
    console.log('📂 /home/user:', filesHome);
    const filesRoot = await sandbox.files.list('/');
    console.log('📂 Root:', filesRoot);

    const dotExpo = await sandbox.files.list('/home/user/.expo').catch(() => 'No .expo folder');
    console.log('📂 .expo folder:', dotExpo);

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testDockerfileCommands();
