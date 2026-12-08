export function taper(length) {
  const weights = new Float64Array(length);
  for (let i = 0; i < length; i++) weights[i] = Math.sin(Math.PI * (i + 0.5) / length) ** 2;
  return weights;
}
