import { requireInput } from '../server/errors.js';

export function config(input) {
  requireInput(input?.version === 1, '请求版本须为 1。');
  const { wav, mains = 50, harmonics = 4, strength = 1, protectedSpans = [] } = input;
  requireInput([50, 60].includes(mains), '工频基准须为 50 或 60 Hz。');
  requireInput(Number.isInteger(harmonics) && harmonics >= 1 && harmonics <= 8, '谐波数须为 1 至 8。');
  requireInput(Number.isFinite(strength) && strength >= 0 && strength <= 1, '去除力度须为 0 至 1。');
  requireInput(Array.isArray(protectedSpans) && protectedSpans.length <= 16, '保护区间最多 16 段。');
  return { wav, mains, harmonics, strength, protectedSpans };
}
