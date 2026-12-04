import { SCENES } from '../engine/state.js';

/**
 * Renders the in-game HUD (pressure gauge, safe band, pin progress, feedback)
 * and scene overlays (menu, paused, won, lost).
 */
export function renderHud(ctx, { width, height, state, level }) {
  ctx.save();

  // Top-left objective & feedback panel
  ctx.fillStyle = 'rgba(11, 19, 21, 0.78)';
  ctx.fillRect(20, 16, 460, 74);
  ctx.fillStyle = '#e6efe9';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(level.name, 34, 40);

  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#7cd4ff';
  ctx.fillText(
    `Pins Unlocked: ${state.puzzle.unlockedPins} / ${state.puzzle.totalPins}`,
    34,
    62,
  );
  ctx.fillStyle = '#c8d6d0';
  ctx.fillText(level.lastFeedback || '', 34, 82);

  // Top-right simulated pressure gauge
  const barX = width - 280;
  const barY = 24;
  const barW = 240;
  const barH = 20;

  ctx.fillStyle = 'rgba(11, 19, 21, 0.78)';
  ctx.fillRect(barX - 16, 16, 272, 62);

  ctx.fillStyle = '#1d3135';
  ctx.fillRect(barX, barY, barW, barH);

  // Safe band highlight
  const safeStart = (state.puzzle.safeBandMin / 100) * barW;
  const safeWidth =
    ((state.puzzle.safeBandMax - state.puzzle.safeBandMin) / 100) * barW;
  ctx.fillStyle = 'rgba(78, 225, 181, 0.35)';
  ctx.fillRect(barX + safeStart, barY, safeWidth, barH);

  // Current pressure fill
  const fillW = Math.max(0, Math.min(1, state.puzzle.pressure / 100)) * barW;
  ctx.fillStyle =
    state.puzzle.pressure > state.puzzle.safeBandMax ? '#ff7675' : '#4ee1b5';
  ctx.fillRect(barX, barY, fillW, barH);

  ctx.fillStyle = '#e6efe9';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(
    `Sim Pressure: ${Math.round(state.puzzle.pressure)} (Safe ${state.puzzle.safeBandMin}-${state.puzzle.safeBandMax})`,
    barX,
    64,
  );

  // Scene overlays
  if (state.scene !== SCENES.PLAYING) {
    ctx.fillStyle = 'rgba(8, 14, 16, 0.72)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#e6efe9';
    ctx.font = 'bold 34px system-ui, sans-serif';

    if (state.scene === SCENES.MENU) {
      ctx.fillText('ORRERY SOLENOID', width / 2, height / 2 - 20);
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText('Press E or Click to Begin', width / 2, height / 2 + 20);
    } else if (state.scene === SCENES.PAUSED) {
      ctx.fillText('PAUSED', width / 2, height / 2 - 10);
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText('Press P / Esc to Resume', width / 2, height / 2 + 24);
    } else if (state.scene === SCENES.WON) {
      ctx.fillStyle = '#4ee1b5';
      ctx.fillText('AUTOCLAVE STABILIZED', width / 2, height / 2 - 16);
      ctx.fillStyle = '#e6efe9';
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText('Press R to Replay', width / 2, height / 2 + 22);
    } else if (state.scene === SCENES.LOST) {
      ctx.fillStyle = '#ff7675';
      ctx.fillText('SYSTEM FAILURE', width / 2, height / 2 - 20);
      ctx.fillStyle = '#e6efe9';
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText(state.failureReason || 'Try again', width / 2, height / 2 + 12);
      ctx.fillText('Press R to Instant Restart', width / 2, height / 2 + 42);
    }
  }

  ctx.restore();
}
