import assert from 'node:assert/strict';
import { once } from 'node:events';
import { makeServer } from '../server/service.js';
import { api } from '../runtime.js';

const server = await makeServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
try {
  const home = await fetch(`${origin}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /type="module"/);
  const script = await fetch(`${origin}/assets/app.js`);
  assert.match(script.headers.get('content-type'), /javascript/);
  await script.text();
  const model = await (await fetch(`${origin}${api}/sample`)).json();
  const post = body => fetch(`${origin}${api}/evaluate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  });
  const legacy = await post(JSON.stringify(model));
  assert.equal(legacy.status, 200);
  assert.equal((await legacy.json()).version, 1);
  const malformed = await post('{');
  assert.equal(malformed.status, 400);
  const invalid = await post('{}');
  assert.equal(invalid.status, 422);
  const missing = await fetch(`${origin}/assets/unknown.js`);
  assert.equal(missing.status, 404);
  const submit = async (operation, input, expected = 200) => {
    const response = await fetch(`${origin}${api}/${operation}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
    });
    const data = await response.json();
    assert.equal(response.status, expected, data.error);
    return data;
  };
  const experiment = (input, expected) => submit('audit', input, expected);


  const result = await experiment(model);
  assert.ok(result.integrity.every(channel => channel.protectedFrames > 0 && channel.changed === 0));
  const tracked = result.windows.filter(window => window.status === 'tracked');
  assert.ok(tracked.length > 0 && tracked.some(window => window.channels.some(channel => channel.attenuationDb >= 3)));
  const unchanged = await experiment({ ...model, strength: 0 });
  assert.equal(unchanged.status, 'residual');
  assert.ok(unchanged.windows.every(window => window.channels.every(channel => channel.attenuationDb === 0)));
  const protectedOnly = await experiment({ ...model, protectedSpans: [[0, 2]] });
  assert.equal(protectedOnly.status, 'unverified');
  assert.ok(protectedOnly.windows.every(window => window.channels.length === 0));
  await experiment({ ...model, strength: 2 }, 422);
  console.log('HTTP 与修复前后工频投影、逐样本保护和证据不足通过');
} finally {
  server.close();
}
