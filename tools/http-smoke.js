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
  const result = await post(JSON.stringify(model));
  assert.equal(result.status, 200);
  assert.equal((await result.json()).version, 1);
  const malformed = await post('{');
  assert.equal(malformed.status, 400);
  const invalid = await post('{}');
  assert.equal(invalid.status, 422);
  const missing = await fetch(`${origin}/assets/unknown.js`);
  assert.equal(missing.status, 404);
  console.log('HTTP 首页、资源、示例、计算与错误处理均通过');
} finally {
  server.close();
}
