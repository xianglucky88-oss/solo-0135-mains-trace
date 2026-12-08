import { config } from './config.js';
import { protection } from './protection.js';
import { readWave } from './read-wave.js';
import { writeWave } from './write-wave.js';
import { clean } from './processing.js';
import { metrics } from './metrics.js';

export function sourceAudio(input) {
  const settings = config(input);
  const audio = readWave(settings.wav);
  const mask = protection(settings.protectedSpans, audio.rate, audio.frames);
  return { audio, settings, mask };
}

export function restore(input) {
  const { audio, settings, mask } = sourceAudio(input);
  return { audio, settings, mask, ...clean(audio, settings, mask) };
}

export function evaluate(input) {
  const { audio, settings, estimates, output } = restore(input);
  return {
    version: 1, rate: audio.rate, frames: audio.frames, channels: audio.channels,
    nominal: settings.mains, protectedSpans: settings.protectedSpans, estimates,
    metrics: metrics(audio.tracks, output), outputWav: writeWave(output, audio.rate),
  };
}
