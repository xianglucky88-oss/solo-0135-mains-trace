import { restore } from './evaluate.js';
import { readWave } from './read-wave.js';
import { writeWave } from './write-wave.js';
import { segments } from './segments.js';
import { eligible } from './eligible.js';
import { project } from './projection.js';
import { protectedAudit } from './protected-audit.js';

export function auditRestoration(input) {
  const { audio, output, ...model } = restore(input);
  return auditDelivery({ audio, ...model, delivery: readWave(writeWave(output, audio.rate)) });
}

export function auditDelivery({ audio, delivery, mask, estimates }) {
  const integrity = protectedAudit(audio, delivery, mask);
  const windows = segments(audio.frames, audio.rate).map((span, index) => {
    const { seconds, status, hz } = estimates[index];
    if (status !== 'tracked') return { seconds, status, hz, channels: [] };
    const { weights } = eligible(span, mask);
    const channels = audio.tracks.map((track, channel) => {
      const end = span.start + span.length;
      const before = project(track.subarray(span.start, end), weights, hz, audio.rate, 1).power;
      const after = project(delivery.tracks[channel].subarray(span.start, end), weights, hz, audio.rate, 1).power;
      const attenuationDb = before > 1e-12 ? 10 * Math.log10(before / Math.max(after, 1e-12)) : null;
      return { channel, before, after, attenuationDb };
    });
    return { seconds, status, hz, channels };
  });
  const usable = windows.flatMap(window => window.channels).filter(channel => channel.attenuationDb !== null);
  const status = integrity.some(channel => channel.changed || channel.newRailSamples) ? 'integrity' :
    !usable.length ? 'unverified' : usable.some(channel => channel.attenuationDb < 3) ? 'residual' : 'qualified';
  return { version: 1, status, integrity, windows };
}
