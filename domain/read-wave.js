import { riff } from './riff.js';
import { waveFormat } from './wave-format.js';

export function readWave(encoded) {
  const { channels, rate, frames, data } = waveFormat(riff(encoded));
  const tracks = Array.from({ length: channels }, () => new Float64Array(frames));
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) tracks[c][i] = data.readInt16LE((i * channels + c) * 2) / 32768;
  }
  return { tracks, rate, frames, channels };
}
