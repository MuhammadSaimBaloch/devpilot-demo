import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { createApp, connect } from './app.js';

test('catalogue reads and persists a vote in the test database', async (t) => {
  await connect();
  const server = createApp().listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    await mongoose.disconnect();
  });
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/api/';
  const read = async () => (await fetch(url + 'products')).json();
  const vote = (sku) =>
    fetch(url + 'votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sku }),
    });
  const [first] = await read();
  assert.equal((await vote('invalid')).status, 400);
  assert.equal((await vote(first.sku)).status, 201);
  assert.equal((await read())[0].votes, first.votes + 1);
});
