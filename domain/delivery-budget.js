export function peakEditRms(source, delivery, mask) {
  return Math.max(...source.tracks.map((track, channel) => {
    let energy = 0;
    let editable = 0;
    for (let frame = 0; frame < track.length; frame++) {
      if (mask[frame]) continue;
      energy += (track[frame] - delivery.tracks[channel][frame]) ** 2;
      editable++;
    }
    return editable ? Math.sqrt(energy / editable) : 0;
  }));
}

export function qualifyCandidate(audit, maxEditRms, editRms) {
  if (audit.status === 'integrity') return 'integrity';
  if (audit.status === 'unverified') return 'unverified';
  if (editRms > maxEditRms) return 'over-budget';
  return audit.status;
}
