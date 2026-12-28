import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:18080';
async function request(path, options = {}) {
  const r = await fetch(base + path, {
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
    ...options,
  });
  assert.ok(r.ok, path + ' returned ' + r.status);
  return r;
}
const health = await (await request('/api/health')).json();
assert.equal(health.database, 'connected');
const html = await (await request('/products')).text();
assert.match(html, /<title>Studio Supply<\/title>/);
const asset = html.match(/src="(\/assets\/[\w-]+\.js)"/)?.[1];
assert.ok(asset);
const bundle = await request(asset);
assert.match(bundle.headers.get('content-type'), /javascript/);
assert.match(await bundle.text(), /\/api\/products/);
const products = async () => (await request('/api/products')).json();
const before = await products();
assert.equal(before.length, 3);
const { sku, votes } = before[0];
const vote = await request('/api/votes', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ sku }),
});
assert.equal(vote.status, 201);
assert.deepEqual(await vote.json(), { sku, votes: votes + 1 });
assert.equal((await products())[0].votes, votes + 1);
assert.equal((await fetch(base + '/api/missing')).status, 404);
console.log('React bundle, database health, vote write/read and missing API route passed.');
