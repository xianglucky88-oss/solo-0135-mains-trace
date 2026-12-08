export function metrics(input, output) {
  return input.map((track, c) => {
    let peak = 0, energy = 0, changed = 0;
    for (let i = 0; i < track.length; i++) {
      const value = output[c][i];
      const difference = track[i] - value;
      peak = Math.max(peak, Math.abs(value));
      energy += difference * difference;
      changed += Number(Math.round(value * 32768) !== Math.round(track[i] * 32768));
    }
    return { peak, removedRms: Math.sqrt(energy / track.length), changed };
  });
}
