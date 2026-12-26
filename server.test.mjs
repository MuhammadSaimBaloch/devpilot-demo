import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { server } from './server.mjs';
let origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
});
test('serves a real health response', async () => {
  const res = await fetch(`${origin}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});
test('serves the sample page and returns 404 for unknown paths', async () => {
  assert.match(await (await fetch(origin)).text(), /Hello from DevPilot/);
  assert.equal((await fetch(`${origin}/missing`)).status, 404);
});
