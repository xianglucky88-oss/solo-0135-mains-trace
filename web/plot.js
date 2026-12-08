export function plot(canvas, series, { min = 0, max = 1, guides = [] } = {}) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const margin = 35;
  const y = value => height - margin - (value - min) * (height - 2 * margin) / (max - min);
  ctx.fillStyle = '#121a24';
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1;
  for (const value of [min, ...guides, max]) {
    ctx.strokeStyle = '#4a5a6f';
    ctx.beginPath();
    ctx.moveTo(margin, y(value));
    ctx.lineTo(width - margin, y(value));
    ctx.stroke();
    ctx.fillStyle = '#d4e1ef';
    ctx.fillText(String(value), 5, y(value) + 3);
  }
  for (const { points, color } of series) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let connected = false;
    for (const [x, value] of points) {
      if (!Number.isFinite(value)) { connected = false; continue; }
      const px = margin + x * (width - 2 * margin);
      if (connected) ctx.lineTo(px, y(value));
      else ctx.moveTo(px, y(value));
      connected = true;
    }
    ctx.stroke();
  }
}
