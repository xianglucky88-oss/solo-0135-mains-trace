import { oscillator } from './oscillator.js';

export function model(components, rate, length) {
  const values = new Float64Array(length);
  for (const { hz, cos, sin } of components) {
    const next = oscillator(hz, rate);
    for (let i = 0; i < length; i++) {
      const [c, s] = next();
      values[i] += c * cos + s * sin;
    }
  }
  return values;
}
