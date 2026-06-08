const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildProjectContext,
  collectBuildDiagnostics,
  extractHealingDetails,
  runTypecheck
} = require('../src/selfHealing');

test('runTypecheck treats a rejected tsc command as a failure and keeps stderr', async () => {
  const manager = {
    sandbox: {
      commands: {
        run: async () => {
          const error = new Error('command failed');
          error.result = { stderr: 'App.tsx(2,3): error TS2304: Cannot find name x.' };
          throw error;
        }
      }
    }
  };

  const result = await runTypecheck(manager);
  assert.equal(result.failed, true);
  assert.match(result.output, /TS2304/);
});

test('collectBuildDiagnostics clears stale Expo errors before post-repair verification', async () => {
  let cleared = false;
  const manager = {
    clearBuildErrors() {
      cleared = true;
    },
    async checkForBundleErrors() {
      return cleared ? null : 'old bundle failure';
    },
    sandbox: {
      commands: {
        run: async () => ({ stdout: '', stderr: '' })
      }
    }
  };

  const diagnostics = await collectBuildDiagnostics(manager, { clearBundleErrors: true });
  assert.equal(cleared, true);
  assert.equal(diagnostics, '');
});

test('buildProjectContext prioritizes referenced files and respects the total budget', () => {
  const files = [
    { path: '/home/user/large.ts', name: 'large.ts', content: 'x'.repeat(100), size: 100 },
    { path: '/home/user/App.tsx', name: 'App.tsx', content: 'broken()', size: 8 },
    { path: '/home/user/small.ts', name: 'small.ts', content: 'ok', size: 2 }
  ];

  const context = buildProjectContext(files, 'App.tsx(1,1): error TS2304', {
    maxContextChars: 70,
    maxFileChars: 200
  });
  assert.match(context, /File: App\.tsx/);
  assert.ok(context.length <= 70);
});

test('extractHealingDetails ignores artifact contents', () => {
  const details = extractHealingDetails('Fixed the missing import.\n<sagawalkArtifact type="file" filePath="App.tsx">code</sagawalkArtifact>');
  assert.equal(details, 'Fixed the missing import.');
});
