const { Sandbox } = require('@e2b/code-interpreter');

(async () => {
  try {
    const sandbox = await Sandbox.create({
      template: 'This_one_sagawalk_bitch_test4', // or 'This_one_sagawalk_bitch'
      apiKey: 'e2b_b618dd7a006f9359fd14ac1515d466eb7d9b6ef6',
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
