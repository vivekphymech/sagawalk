const test = require('node:test');
const assert = require('node:assert/strict');
const E2BManager = require('../parser/e2binteg');
const StreamingArtifactProcessor = require('../parser/parser');

test('sandbox defaults leave enough time for generation and preview', () => {
  const manager = new E2BManager();
  assert.equal(manager.config.sandboxLifetimeMs, 30 * 60 * 1000);
  assert.equal(manager.config.readySandboxLifetimeMs, 60 * 60 * 1000);
});

test('renewSandboxLifetime extends the running sandbox from now', async () => {
  let renewedFor = 0;
  const manager = new E2BManager({ readySandboxLifetimeMs: 5 * 60 * 1000 });
  manager.sandbox = {
    setTimeout: async timeoutMs => {
      renewedFor = timeoutMs;
    }
  };

  assert.equal(await manager.renewSandboxLifetime(), true);
  assert.equal(renewedFor, 5 * 60 * 1000);
});

test('terminated background processes are classified as expected shutdowns', () => {
  const manager = new E2BManager();
  assert.equal(manager.isExpectedBackgroundTermination(new Error('2: [unknown] terminated')), true);
  assert.equal(manager.isExpectedBackgroundTermination(new Error('connection refused')), false);
});

test('parser detects truncated pending artifact and extracts spaced attributes', async () => {
  const written = [];
  const parser = new StreamingArtifactProcessor(
    async (filePath, content) => written.push({ filePath, content }),
    async () => {},
    async () => {}
  );

  await parser.processchunk('<sagawalkArtifact type = "file" filePath = "app/ok.ts">export const x = 1;</sagawalkArtifact>');
  assert.equal(written.length, 1);
  assert.equal(written[0].filePath, 'app/ok.ts');
  assert.equal(parser.hasPendingArtifact(), false);

  await parser.processchunk('<sagawalkArtifact type="file" filePath="app/screens/MyMaskScreen.tsx">import React from');
  assert.equal(parser.hasPendingArtifact(), true);
  const info = parser.getPendingArtifactInfo();
  assert.equal(info.type, 'file');
  assert.equal(info.filePath, 'app/screens/MyMaskScreen.tsx');
});

test('checkForBundleErrors requests the Metro JS bundle and surfaces bundle failures', async () => {
  const manager = new E2BManager();
  const commandsRun = [];
  manager.sandbox = {
    commands: {
      run: async (cmd) => {
        commandsRun.push(cmd);
        if (cmd.includes('head -c 10000')) {
          return { stdout: '<html><script src="/index.ts.bundle?platform=web&dev=true"></script></html>', stderr: '' };
        }
        return {
          stdout: 'STATUS:500\n{"type":"UnableToResolveError","message":"Unable to resolve \\"./missing\\" from \\"App.tsx\\""}',
          stderr: ''
        };
      }
    }
  };

  const err = await manager.checkForBundleErrors({ waitMs: 0 });
  assert.equal(commandsRun.length, 2);
  assert.match(commandsRun[1], /\/index\.ts\.bundle\?platform=web&dev=true/);
  assert.match(err, /Unable to resolve/);
});
