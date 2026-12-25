const { Sandbox } = require('@e2b/code-interpreter');

(async () => {
  try {
    const sandbox = await Sandbox.create({
      template: 'This_one_sagawalk',
      apiKey: process.env.E2B_API_KEY,
    });

    console.log('✅ Sandbox started');

    
    

     
    

    const expoTest = await sandbox.runCode('npx --yes create-expo-app@latest test-app --template blank');
    console.log('Manual Expo creation:', expoTest.stdout, expoTest.stderr);

    const files = await sandbox.files.list('/home/user');
    console.log('📂 /home/user:', files);

    
  } catch (err) {
    console.error('❌ Sandbox error:', err);
  }
})();
