export function oscillator(hz, rate) {
  const phase = 2 * Math.PI * hz / rate;
  const cosine = Math.cos(phase), sine = Math.sin(phase);
  let re = 1, im = 0;
  return () => {
    const pair = [re, im];
    [re, im] = [re * cosine - im * sine, im * cosine + re * sine];
    return pair;
  };
}
