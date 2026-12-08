import assert from 'node:assert/strict';
import { evaluate } from '../domain/evaluate.js';
import { sample } from '../domain/sample.js';
import { readWave } from '../domain/read-wave.js';
import { writeWave } from '../domain/write-wave.js';

const input = sample();
const report = evaluate(input);
const tracked = report.estimates.filter(item => item.status === 'tracked');
const wave = readWave(input.wav);
const output = readWave(report.outputWav);

const checks = {
  pcm() { assert.deepEqual([output.rate, output.frames, output.channels], [wave.rate, wave.frames, wave.channels]); },
  drift() { assert.ok(tracked.length >= 5); assert.ok(tracked.at(-1).hz - tracked[0].hz >= 0.75); },
  stereo() {
    assert.equal(tracked[0].components.length, 2);
    assert.notDeepEqual(tracked[0].components[0][0], tracked[0].components[1][0]);
  },
  harmonics() {
    const [fundamental, second, third] = tracked[0].components[0];
    assert.deepEqual([fundamental.hz * 2, fundamental.hz * 3], [second.hz, third.hz]);
  },
  attenuation() { assert.ok(report.metrics.every(entry => entry.removedRms > 0.045 && entry.changed > 0)); },
  zero_strength() { assert.equal(evaluate({ ...input, strength: 0 }).outputWav, input.wav); },
  full_protection() {
    const protectedReport = evaluate({ ...input, protectedSpans: [[0, 2]] });
    assert.ok(protectedReport.estimates.every(entry => entry.status === 'protected'));
    assert.equal(protectedReport.outputWav, input.wav);
  },
  partial_protection() {
    assert.deepEqual(output.tracks[1].slice(6600, 7400), wave.tracks[1].slice(6600, 7400));
    assert.notDeepEqual(output.tracks[1].slice(1600, 2400), wave.tracks[1].slice(1600, 2400));
  },
  weak_signal() {
    const silent = evaluate({ ...input, wav: writeWave([new Float64Array(8000)], 8000) });
    assert.ok(silent.estimates.every(entry => entry.status !== 'tracked'));
    assert.equal(silent.metrics[0].removedRms, 0);
  },
  invalid_input() {
    assert.throws(() => evaluate({ ...input, wav: 'AA==' }), /WAV|RIFF/);
    assert.throws(() => evaluate({ ...input, harmonics: 9 }), /谐波/);
  },
};

const requested = process.argv[2];
if (requested) assert.ok(Object.hasOwn(checks, requested), `未知工作流 ${requested}`);
for (const [name, check] of Object.entries(checks)) {
  if (!requested || requested === name) {
    check();
    console.log(`通过 ${name}`);
  }
}
