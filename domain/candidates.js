import { project } from './projection.js';

export function candidates(tracks, weights, nominal, rate) {
  const stride = Math.max(1, Math.floor(rate / 4000));
  const spectrum = [];
  for (let slot = -8; slot <= 8; slot++) {
    const hz = nominal + slot / 4;
    let score = 0;
    for (const track of tracks) {
      score += project(track, weights, hz, rate, stride).power;
      score += 0.5 * project(track, weights, hz * 2, rate, stride).power;
    }
    spectrum.push({ hz, score: score / tracks.length });
  }
  return spectrum;
}
