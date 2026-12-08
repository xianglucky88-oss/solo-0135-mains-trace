import { requireInput } from '../server/errors.js';

export function riff(encoded) {
  requireInput(typeof encoded === 'string' && encoded.length >= 60 && encoded.length <= 3_000_000 && /^[\w+/]+={0,2}$/.test(encoded) && !encoded.includes('_'), '请选择有效的 Base64 WAV。');
  const bytes = Buffer.from(encoded, 'base64');
  requireInput(bytes.toString('base64') === encoded, 'WAV 编码不完整。');
  const end = bytes.length >= 12 ? bytes.readUInt32LE(4) + 8 : 0;
  requireInput(end >= 12 && end === bytes.length && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE', 'WAV 容器头或长度不一致。');
  const chunks = new Map();
  let offset = 12;
  while (offset + 8 <= end) {
    const tag = bytes.toString('ascii', offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const start = offset + 8;
    const padded = start + size + size % 2;
    requireInput(padded <= end, 'WAV 数据块不完整。');
    if (tag === 'fmt ' || tag === 'data') {
      requireInput(!chunks.has(tag), 'WAV 格式块或采样块重复。');
      chunks.set(tag, bytes.subarray(start, start + size));
    }
    offset = padded;
  }
  requireInput(offset === end && chunks.has('fmt ') && chunks.has('data'), 'WAV 缺少采样块或格式块。');
  return chunks;
}
