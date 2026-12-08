import { project } from './projection.js';

export function harmonicFit(tracks, weights, baseHz, harmonics, rate) {
  return tracks.map(track => Array.from({ length: harmonics }, (_, index) => {
    const hz = baseHz * (index + 1);
    return { hz, ...project(track, weights, hz, rate, 1) };
  }));
}
