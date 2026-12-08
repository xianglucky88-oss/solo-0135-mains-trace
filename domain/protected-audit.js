export function protectedAudit(source, delivery, mask) {
  return source.tracks.map((track, channel) => {
    let protectedFrames = 0;
    let changed = 0;
    let newRailSamples = 0;
    for (let i = 0; i < track.length; i++) {
      const before = track[i];
      const after = delivery.tracks[channel][i];
      if (mask[i]) {
        protectedFrames++;
        if (before !== after) changed++;
      }
      const rail = value => value === -1 || value === 32767 / 32768;
      if (rail(after) && !rail(before)) newRailSamples++;
    }
    return { channel, protectedFrames, changed, newRailSamples };
  });
}
