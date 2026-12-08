export function confidence(spectrum) {
  const best = spectrum.reduce((a, b) => b.score > a.score ? b : a);
  const floor = spectrum.reduce((sum, bin) => sum + bin.score, 0) / spectrum.length;
  const contrast = best.score / Math.max(floor, 1e-10);
  const status = best.score < 1e-6 ? 'weak' : contrast < 1.28 ? 'uncertain' : 'tracked';
  return { hz: best.hz, power: best.score, contrast, status };
}
