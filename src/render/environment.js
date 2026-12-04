/**
 * Renders the layered ancient imperial terrace garden background
 * in logical 1280x720 coordinates.
 */
export function renderImperialTerrace(
  ctx,
  { width, height, timeSeconds = 0, fogDensity = 0.14 } = {},
) {
  // 1. Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0c181b');
  sky.addColorStop(0.55, '#162d31');
  sky.addColorStop(1, '#1d3a3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // 2. Distant imperial mountain silhouettes
  ctx.fillStyle = '#112427';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.62);
  ctx.lineTo(width * 0.18, height * 0.42);
  ctx.lineTo(width * 0.36, height * 0.56);
  ctx.lineTo(width * 0.58, height * 0.36);
  ctx.lineTo(width * 0.78, height * 0.52);
  ctx.lineTo(width, height * 0.44);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // 3. Jade-inlaid terrace pillars
  const pillarPositions = [width * 0.12, width * 0.38, width * 0.64, width * 0.88];
  for (const px of pillarPositions) {
    ctx.fillStyle = '#1c3336';
    ctx.fillRect(px - 18, height * 0.32, 36, height * 0.68);
    ctx.fillStyle = '#3c8d7b';
    ctx.fillRect(px - 6, height * 0.36, 12, height * 0.45);
  }

  // 4. Lower stone terrace floor & balustrade
  ctx.fillStyle = '#24383b';
  ctx.fillRect(0, height * 0.78, width, height * 0.22);
  ctx.fillStyle = '#334d50';
  ctx.fillRect(0, height * 0.78, width, 10);

  // 5. Subtle atmospheric mist
  const drift = Math.sin(timeSeconds * 0.35) * 40;
  ctx.fillStyle = `rgba(176, 224, 212, ${Math.max(0, Math.min(0.45, fogDensity))})`;
  ctx.fillRect(drift - 60, height * 0.64, width + 120, height * 0.14);
}
