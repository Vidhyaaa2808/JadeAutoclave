/**
 * Clamps frame delta time to [0, maxDeltaSeconds] to prevent instability
 * after tab switches or frame spikes.
 */
export function clampDeltaSeconds(rawDeltaSeconds, maxDeltaSeconds = 0.05) {
  if (!Number.isFinite(rawDeltaSeconds) || rawDeltaSeconds <= 0) {
    return 0;
  }
  return Math.min(rawDeltaSeconds, maxDeltaSeconds);
}

/**
 * Creates a requestAnimationFrame-driven game loop with separated update
 * and render callbacks and duplicate-start protection.
 */
export function createGameLoop({
  maxDeltaSeconds = 0.05,
  onUpdate = () => {},
  onRender = () => {},
  requestFrame = (cb) => globalThis.requestAnimationFrame(cb),
  cancelFrame = (id) => globalThis.cancelAnimationFrame(id),
} = {}) {
  let rafId = null;
  let running = false;
  let lastTimestampMs = null;

  const tick = (timestampMs) => {
    if (!running) {
      return;
    }

    const rawDt =
      lastTimestampMs === null ? 0 : (timestampMs - lastTimestampMs) / 1000;
    lastTimestampMs = timestampMs;

    const dt = clampDeltaSeconds(rawDt, maxDeltaSeconds);
    onUpdate(dt);
    onRender();

    if (running) {
      rafId = requestFrame(tick);
    }
  };

  const start = () => {
    if (running) {
      return false;
    }
    running = true;
    lastTimestampMs = null;
    rafId = requestFrame(tick);
    return true;
  };

  const stop = () => {
    if (!running) {
      return false;
    }
    running = false;
    if (rafId !== null) {
      cancelFrame(rafId);
      rafId = null;
    }
    lastTimestampMs = null;
    return true;
  };

  const isRunning = () => running;

  return {
    start,
    stop,
    tick,
    isRunning,
  };
}
