/**
 * Evaluates a deterministic cyclic timing window based on game time.
 * The target beat sits at the midpoint of each cycle.
 */
export function evaluateTimingWindow(
  timeSeconds,
  cycleSeconds = 4,
  windowHalfWidth = 0.55,
) {
  const safeCycle = Math.max(0.1, cycleSeconds);
  const phase = ((timeSeconds % safeCycle) + safeCycle) % safeCycle;
  const target = safeCycle / 2;
  const distanceFromTarget = Math.abs(phase - target);

  return {
    aligned: distanceFromTarget <= windowHalfWidth,
    progress: phase / safeCycle,
    distanceFromTarget,
  };
}

/**
 * Checks whether an epicycle arm tip is aligned with a target point.
 */
export function evaluateArmAlignment(armTip, targetPoint, tolerance = 32) {
  return Math.hypot(armTip.x - targetPoint.x, armTip.y - targetPoint.y) <= tolerance;
}

/**
 * Checks whether two epicycle arm tips are simultaneously within tolerance
 * of each other's vertical or radial sync zone.
 */
export function evaluateDualArmSync(tipA, tipB, maxDeltaY = 45) {
  return Math.abs(tipA.y - tipB.y) <= maxDeltaY;
}
