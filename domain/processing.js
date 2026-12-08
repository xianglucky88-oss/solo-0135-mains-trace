import { segments } from './segments.js';
import { eligible } from './eligible.js';
import { candidates } from './candidates.js';
import { confidence } from './confidence.js';
import { harmonicFit } from './harmonic-fit.js';
import { model } from './model.js';
import { mixer } from './overlap.js';

export function restorationModel(audio, settings, mask) {
  const { tracks, rate, frames, channels } = audio;
  const mix = mixer(channels, frames);
  const estimates = [];
  for (const span of segments(frames, rate)) {
    const { weights, fraction } = eligible(span, mask);
    const clips = tracks.map(track => track.subarray(span.start, span.start + span.length));
    const estimate = fraction < 0.65 ? { status: 'protected', hz: null, power: 0, contrast: 0 } : confidence(candidates(clips, weights, settings.mains, rate));
    const fit = estimate.status === 'tracked' ? harmonicFit(clips, weights, estimate.hz, settings.harmonics, rate) : null;
    mix.add(span.start, weights, fit?.map(components => model(components, rate, span.length)));
    estimates.push({ seconds: (span.start + span.length / 2) / rate, coverage: fraction, ...estimate, components: fit });
  }
  return { estimates, render: strength => mix.finish(tracks, strength) };
}

export function clean(audio, settings, mask) {
  const { estimates, render } = restorationModel(audio, settings, mask);
  return { estimates, output: render(settings.strength) };
}
