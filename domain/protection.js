import { requireInput } from '../server/errors.js';

export function protection(spans, rate, frames) {
  const mask = new Uint8Array(frames);
  for (const span of spans) {
    requireInput(Array.isArray(span) && span.length === 2 && span.every(Number.isFinite), '保护区间字段须为 [起始, 结束] 秒。');
    const [start, end] = span;
    requireInput(start >= 0 && end > start && end <= frames / rate, '保护区间越过录音头尾。');
    mask.fill(1, Math.ceil(start * rate), Math.ceil(end * rate));
  }
  return mask;
}
