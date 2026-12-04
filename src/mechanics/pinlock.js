/**
 * Creates a solenoid-coordinated pin-lock node.
 */
export function createPinLock({
  id,
  requiredBand = 'safe',
  requireCrystalBalanced = false,
  requireTimingWindow = false,
}) {
  if (!id) {
    throw new Error('PinLock id is required.');
  }

  return {
    id,
    unlocked: false,
    requiredBand,
    requireCrystalBalanced,
    requireTimingWindow,
  };
}

/**
 * Evaluates whether the crystal on the tilting beam is within safe balance limits.
 */
export function evaluateCrystalBalance(tiltDegrees, maxSafeTilt = 15) {
  return Math.abs(tiltDegrees) <= maxSafeTilt;
}

/**
 * Attempts to unlock a pin-lock node; succeeds only when all configured
 * pressure, crystal-balance, and timing conditions are satisfied.
 */
export function attemptPinUnlock(
  pin,
  { pressureBand, crystalBalanced = true, timingAligned = true } = {},
) {
  if (pin.unlocked) {
    return { unlocked: true, reason: 'Already unlocked' };
  }

  if (pressureBand !== pin.requiredBand) {
    return {
      unlocked: false,
      reason: `Pressure must be in ${pin.requiredBand} band (currently ${pressureBand})`,
    };
  }

  if (pin.requireCrystalBalanced && !crystalBalanced) {
    return {
      unlocked: false,
      reason: 'Crystal beam is out of balance',
    };
  }

  if (pin.requireTimingWindow && !timingAligned) {
    return {
      unlocked: false,
      reason: 'Planetary arm is outside timing window',
    };
  }

  pin.unlocked = true;
  return { unlocked: true, reason: 'Pin unlocked' };
}

/**
 * Enforces sequential pin-lock unlocking: a pin can only unlock if all
 * preceding pins in the sequence are already unlocked.
 */
export function attemptSequentialPinUnlock(pins, index, context) {
  if (index < 0 || index >= pins.length) {
    return { unlocked: false, reason: 'Invalid pin index' };
  }
  for (let i = 0; i < index; i++) {
    if (!pins[i].unlocked) {
      return {
        unlocked: false,
        reason: `Unlock Pin ${i + 1} before Pin ${index + 1}`,
      };
    }
  }
  return attemptPinUnlock(pins[index], context);
}
