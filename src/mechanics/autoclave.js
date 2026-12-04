/**
 * Fictional game-simulation pressure bands for the jade-tablet autoclave.
 */
export const PRESSURE_BANDS = Object.freeze({
  LOW: 'low',
  SAFE: 'safe',
  HIGH: 'high',
  OVERPRESSURE: 'overpressure',
});

/**
 * Evaluates the current simulated pressure against the target safe band.
 */
export function evaluatePressureBand(
  pressure,
  safeMin = 35,
  safeMax = 70,
  maxPressure = 100,
) {
  if (pressure >= maxPressure) {
    return PRESSURE_BANDS.OVERPRESSURE;
  }
  if (pressure < safeMin) {
    return PRESSURE_BANDS.LOW;
  }
  if (pressure <= safeMax) {
    return PRESSURE_BANDS.SAFE;
  }
  return PRESSURE_BANDS.HIGH;
}

/**
 * Cycles a simulated steam valve and applies an immediate deterministic
 * pressure impulse clamped to [0, 100].
 */
export function cycleSteamValve(valve, puzzleState) {
  valve.active = !valve.active;
  const delta = valve.active ? 12 : -8;
  puzzleState.pressure = Math.max(0, Math.min(100, puzzleState.pressure + delta));
  return {
    active: valve.active,
    pressure: puzzleState.pressure,
    band: evaluatePressureBand(
      puzzleState.pressure,
      puzzleState.safeBandMin,
      puzzleState.safeBandMax,
    ),
  };
}

/**
 * Advances simulated autoclave pressure over dt seconds based on active valves
 * and passive steam bleed.
 */
export function stepAutoclavePressure(puzzleState, valves = [], dt = 0) {
  const activeCount = valves.filter((v) => v.active).length;
  const netRate = activeCount * 14 - 6;
  puzzleState.pressure = Math.max(
    0,
    Math.min(100, puzzleState.pressure + netRate * dt),
  );
  return evaluatePressureBand(
    puzzleState.pressure,
    puzzleState.safeBandMin,
    puzzleState.safeBandMax,
  );
}
