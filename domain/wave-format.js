import { requireInput } from '../server/errors.js';

export function waveFormat(chunks) {
  const fmt = chunks.get('fmt ');
  const data = chunks.get('data');
  requireInput(fmt.length >= 16, 'WAV 格式块太短。');
  const channels = fmt.readUInt16LE(2);
  const rate = fmt.readUInt32LE(4);
  const frameSize = 2 * channels;
  requireInput(fmt.readUInt16LE(0) === 1 && fmt.readUInt16LE(14) === 16 && [1, 2].includes(channels), '只接受单声道或双声道 PCM 16 位 WAV。');
  requireInput(rate >= 8000 && rate <= 48000 && fmt.readUInt16LE(12) === frameSize && fmt.readUInt32LE(8) === rate * frameSize && data.length % frameSize === 0, 'WAV 采样率或帧格式无效。');
  const frames = data.length / frameSize;
  requireInput(frames >= Math.ceil(rate / 3) && frames <= rate * 8, '录音时长须在三分之一秒至 8 秒之间。');
  return { channels, rate, frames, data };
}
