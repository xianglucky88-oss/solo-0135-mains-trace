import { taper } from './taper.js';

export function eligible(span, protectedMask) {
  const weights = taper(span.length);
  let count = 0;
  for (let i = 0; i < span.length; i++) {
    if (protectedMask[span.start + i]) weights[i] = 0;
    else count++;
  }
  return { weights, fraction: count / span.length };
}
