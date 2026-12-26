const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const axios = require('axios');

test('chat retries unavailable model routes and fails closed for invalid keys', async t => {
  const app = express();
  app.use(express.json(), require('../routes/chatbot'));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise(resolve => server.once('listening', resolve));
  const original = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = 'test';
  t.after(() => {
    if (original === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = original;
  });
  const calls = [];
  const mock = t.mock.method(axios, 'post', async (url, body) => {
    calls.push(body.model);
    assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
    assert.equal(typeof body.model, 'string');
    assert.ok(body.model.endsWith(':free'));
    assert.equal(body.provider.data_collection, 'deny');
    if (calls.length === 1) throw { response: { status: 404 } };
    if (calls.length === 2) return { data: { choices: [{ message: { content: '' } }] } };
    return { data: { model: body.model, choices: [{ message: { content: 'generated' } }] } };
  });
  const request = () => fetch('http://127.0.0.1:' + server.address().port + '/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Skills' })
  });
  assert.equal((await (await request()).json()).response, 'generated');
  assert.equal(new Set(calls).size, 3);
  mock.mock.mockImplementation(async () => { throw { response: { status: 401 } }; });
  assert.equal((await request()).status, 503);
  assert.equal(mock.mock.callCount(), 4);
});
