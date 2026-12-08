export function writeWave(tracks, rate) {
  const channels = tracks.length;
  const length = tracks[0].length * channels * 2;
  const bytes = Buffer.alloc(44 + length);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(channels, 22);
  bytes.writeUInt32LE(rate, 24);
  bytes.writeUInt32LE(rate * channels * 2, 28);
  bytes.writeUInt16LE(channels * 2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36);
  bytes.writeUInt32LE(length, 40);
  for (let i = 0; i < tracks[0].length; i++) {
    for (let c = 0; c < channels; c++) {
      const value = Math.max(-32768, Math.min(32767, Math.round(tracks[c][i] * 32768)));
      bytes.writeInt16LE(value, 44 + (i * channels + c) * 2);
    }
  }
  return bytes.toString('base64');
}
