import { writeWave } from './write-wave.js';

export function sample() {
  const rate = 8000, frames = rate * 2;
  const tracks = [0, 1].map(c => Float64Array.from({ length: frames }, (_, i) => {
    const t = i / rate;
    const phase = 2 * Math.PI * (49.4 * t + 0.32 * t * t);
    const voice = 0.11 * Math.sin(2 * Math.PI * 288 * t) * (0.55 + 0.45 * Math.cos(2 * Math.PI * 3 * t));
    return voice + (c ? 0.11 : 0.17) * Math.sin(phase + 0.4 * c) + 0.045 * Math.sin(phase * 2 + 0.3);
  }));
  return { version: 1, wav: writeWave(tracks, rate), mains: 50, harmonics: 3, strength: 0.9, protectedSpans: [[0.82, 0.94]] };
}
