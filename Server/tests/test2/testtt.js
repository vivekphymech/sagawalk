const { Sandbox } = require('@e2b/code-interpreter');

(async () => {
  try {
    const sandbox = await Sandbox.create({
      template: 'hzwepcnnipibtzev922h', // or 'This_one_sagawalk_bitch'
      apiKey: 'e2b_b618dd7a006f9359fd14ac1515d466eb7d9b6ef6',
    });

    console.log('✅ Sandbox started');

    const files = await sandbox.files.list('/home/user');
    console.log('📂 /home/user:', files);
    const list = await sandbox.files.list('/');
    console.log('Root:', list);

     
    const dotExpo = await sandbox.files.list('/home/user/.expo').catch(() => 'No .expo folder');
    console.log('📂 .expo folder:', dotExpo);

    
  } catch (err) {
    console.error('❌ Sandbox error:', err);
  }
})();
