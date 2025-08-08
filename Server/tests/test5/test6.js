const { Sandbox } = require('@e2b/code-interpreter');

(async () => {
  // Pass the ID string, not an object
  const sandbox = await Sandbox.create('This_one_sagawalk_bitch_test6');
  console.log('✅ Sandbox with Expo started');

  const files = await sandbox.files.list('/home/user');
  console.log('📂 /home/user:', files);
})();
