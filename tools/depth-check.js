import assert from 'node:assert/strict';
import { once } from 'node:events';
import { makeServer } from '../server/service.js';
import { api } from '../runtime.js';
import { sample } from '../domain/sample.js';
import { evaluate } from '../domain/evaluate.js';
const server = await makeServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}${api}/plan`;
async function submit(input, status = 200) {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const data = await response.json();
  assert.equal(response.status, status, data.error);
  return data;
}
try {
  const audio = sample();
  const request = { audio, strengths: [1, 0.5, 0, 0.25], maxEditRms: 0.1 };
  const released = await submit(request);
  assert.equal(released.status, 'released');
  assert.equal(released.selected, 0.5);
  assert.deepEqual(released.candidates.map(row => row.status), ['residual', 'residual', 'qualified', 'over-budget']);
  assert.equal(released.outputWav, evaluate({ ...audio, strength: 0.5 }).outputWav);
  assert.ok(released.candidates.every(row => row.integrity.every(c => c.changed === 0 && c.newRailSamples === 0)));
  const boundary = released.candidates.find(row => row.strength === 0.5).editRms;
  assert.equal((await submit({ ...request, maxEditRms: boundary })).selected, 0.5);
  const withheld = await submit({ ...request, maxEditRms: boundary - 1e-8 });
  assert.equal(withheld.status, 'withheld');
  assert.equal(withheld.outputWav, null);
  const protectedOnly = await submit({ ...request, audio: { ...audio, protectedSpans: [[0, 2]] } });
  assert.ok(protectedOnly.candidates.every(row => row.status === 'unverified'));
  await submit({ ...request, strengths: [0.5, 0.5] }, 422);
  console.log('预算边界、最低合格力度、样本完整性与同一交付 WAV通过');
} finally {
  server.close();
}
