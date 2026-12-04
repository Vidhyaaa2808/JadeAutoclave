/**
 * Renders moving cracking-stone counterweights and subtle rising steam puffs
 * above active steam valves.
 */
export function renderCounterweights(ctx, counterweights = []) {
  ctx.save();
  for (const cw of counterweights) {
    ctx.fillStyle = '#5a5f63';
    ctx.fillRect(cw.x, cw.y, cw.width, cw.height);
    ctx.strokeStyle = '#ff7675';
    ctx.lineWidth = 2;
    ctx.strokeRect(cw.x, cw.y, cw.width, cw.height);
  }
  ctx.restore();
}

export function renderSteamParticles(ctx, valves = [], timeSeconds = 0) {
  ctx.save();
  for (const valve of valves) {
    if (!valve.active) {
      continue;
    }
    for (let i = 0; i < 3; i++) {
      const phase = (timeSeconds * 1.4 + i * 0.33) % 1;
      const px = valve.x + valve.width / 2 + Math.sin(timeSeconds * 3 + i) * 6;
      const py = valve.y - phase * 42;
      const alpha = (1 - phase) * 0.45;
      ctx.fillStyle = `rgba(210, 240, 235, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 5 + phase * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
