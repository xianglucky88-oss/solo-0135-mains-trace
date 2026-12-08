import { oscillator } from './oscillator.js';

export function project(track, weights, hz, rate, stride) {
  const oscillate = oscillator(hz, rate / stride);
  let yc = 0, ys = 0, cc = 0, ss = 0, cs = 0, weight = 0;
  for (let i = 0; i < track.length; i += stride) {
    const [c, s] = oscillate();
    const w = weights[i];
    yc += w * track[i] * c;
    ys += w * track[i] * s;
    cc += w * c * c;
    ss += w * s * s;
    cs += w * c * s;
    weight += w;
  }
  const denominator = cc * ss - cs * cs;
  if (denominator <= 1e-6) return { cos: 0, sin: 0, power: 0 };
  const cos = (yc * ss - ys * cs) / denominator;
  const sin = (ys * cc - yc * cs) / denominator;
  return { cos, sin, power: (yc * cos + ys * sin) / weight };
}
