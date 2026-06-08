const test = require('node:test');
const assert = require('node:assert/strict');
const { getChoiceContent, getResponseContent } = require('../src/aiStreamUtils');

test('getChoiceContent reads standard streaming content', () => {
  assert.equal(getChoiceContent({ delta: { content: 'hello' } }), 'hello');
});

test('getChoiceContent reads reasoning_content fallback', () => {
  assert.equal(getChoiceContent({ delta: { reasoning_content: 'fallback' } }), 'fallback');
});

test('getResponseContent reads non-stream message content', () => {
  const response = { choices: [{ message: { content: 'full response' } }] };
  assert.equal(getResponseContent(response), 'full response');
});
