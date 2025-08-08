const { Sandbox } = require('@e2b/code-interpreter');

(async () => {
  try {
    const sandbox = await Sandbox.create({
      template: 'This_one_sagawalk_bitch_testnextt', // or 'This_one_sagawalk_bitch'
      apiKey: 'e2b_b618dd7a006f9359fd14ac1515d466eb7d9b6ef6',
    }); // your built template

    console.log('✅ Sandbox started');

    const files = await sandbox.files.list('/home/user');

    const filenames = files.map(f => f.name);
    const hasAppJson = filenames.includes('app.json');
    const hasPackageJson = filenames.includes('package.json');

    if (hasAppJson && hasPackageJson) {
      console.log('✅ Expo project exists (app.json + package.json found)');
    } else {
      console.error('❌ Expo project not found. Missing files:', {
        hasAppJson,
        hasPackageJson
      });
    }

    await sandbox.close();
  } catch (err) {
    console.error('❌ Error during test:', err);
  }
})();
