export function segments(frames, rate) {
  const length = Math.min(frames, Math.round(rate * 0.5));
  const step = Math.floor(length / 2);
  const windows = [];
  for (let start = 0; ; start = Math.min(start + step, frames - length)) {
    windows.push({ start, length });
    if (start + length === frames) return windows;
  }
}
