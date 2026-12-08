export function mixer(channels, frames) {
  const outputs = Array.from({ length: channels }, () => new Float64Array(frames));
  const coverage = new Float64Array(frames);
  return {
    add(start, weights, models) {
      for (let i = 0; i < weights.length; i++) {
        const frame = start + i;
        coverage[frame] += weights[i];
        if (models) for (let c = 0; c < channels; c++) outputs[c][frame] += weights[i] * models[c][i];
      }
    },
    finish(tracks, strength) {
      return tracks.map((track, c) => track.map((value, i) => {
        if (!coverage[i]) return value;
        return Math.max(-1, Math.min(32767 / 32768, value - strength * outputs[c][i] / Math.max(coverage[i], 0.1)));
      }));
    },
  };
}
