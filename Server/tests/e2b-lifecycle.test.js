const test = require('node:test');
const assert = require('node:assert/strict');
const E2BManager = require('../parser/e2binteg');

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
