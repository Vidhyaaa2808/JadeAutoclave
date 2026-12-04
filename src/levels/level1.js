import { OBJECT_TYPES, createInteractiveObject } from '../entities/objects.js';
import { cycleSteamValve, evaluatePressureBand, stepAutoclavePressure } from '../mechanics/autoclave.js';
import { attemptPinUnlock, createPinLock } from '../mechanics/pinlock.js';

/**
 * Creates Level 1 (Introduction): single-screen imperial terrace,
 * two-node autoclave assembly, steam valve teaching, no cracking-stone counterweights.
 */
export function createLevel1() {
  const platforms = [
    createInteractiveObject({ id: 'l1-floor', type: OBJECT_TYPES.PLATFORM, x: 0, y: 560, width: 1280, height: 160 }),
    createInteractiveObject({ id: 'l1-step-1', type: OBJECT_TYPES.PLATFORM, x: 260, y: 460, width: 220, height: 24 }),
    createInteractiveObject({ id: 'l1-step-2', type: OBJECT_TYPES.PLATFORM, x: 640, y: 400, width: 260, height: 24 }),
  ];

  const valves = [
    createInteractiveObject({
      id: 'l1-valve-1',
      type: OBJECT_TYPES.VALVE,
      x: 180,
      y: 516,
      width: 40,
      height: 44,
      label: 'Intake Steam Valve',
    }),
  ];

  const solenoids = [
    createInteractiveObject({
      id: 'l1-sol-1',
      type: OBJECT_TYPES.SOLENOID,
      x: 350,
      y: 416,
      width: 40,
      height: 44,
      label: 'Jade Node A',
    }),
    createInteractiveObject({
      id: 'l1-sol-2',
      type: OBJECT_TYPES.SOLENOID,
      x: 750,
      y: 356,
      width: 40,
      height: 44,
      label: 'Jade Node B',
    }),
  ];

  const pins = [
    createPinLock({ id: 'l1-sol-1', requiredBand: 'safe' }),
    createPinLock({ id: 'l1-sol-2', requiredBand: 'safe' }),
  ];

  return {
    id: 1,
    name: 'Imperial Terrace — Introduction',
    fogDensity: 0.12,
    platforms,
    valves,
    solenoids,
    pins,
    epicycleArms: [],
    counterweights: [],
    crystalTilt: 0,
    lastFeedback: 'Cycle the steam valve (E or Click) to reach the SAFE pressure band (35–70).',
  };
}

/**
 * Advances Level 1 simulation by dt seconds.
 */
export function updateLevel1(level, state, dt) {
  const band = stepAutoclavePressure(state.puzzle, level.valves, dt);
  return { band };
}

/**
 * Handles player interaction with a Level 1 valve or solenoid.
 */
export function interactLevel1Object(level, state, obj) {
  if (!obj) {
    return { ok: false, message: 'Nothing to interact with.' };
  }

  if (obj.type === OBJECT_TYPES.VALVE) {
    const result = cycleSteamValve(obj, state.puzzle);
    level.lastFeedback = `Valve ${result.active ? 'OPEN' : 'CLOSED'} — Pressure ${Math.round(result.pressure)} (${result.band.toUpperCase()})`;
    return { ok: true, message: level.lastFeedback };
  }

  if (obj.type === OBJECT_TYPES.SOLENOID) {
    const pin = level.pins.find((p) => p.id === obj.id);
    if (!pin) {
      return { ok: false, message: 'Unlinked solenoid.' };
    }
    const band = evaluatePressureBand(
      state.puzzle.pressure,
      state.puzzle.safeBandMin,
      state.puzzle.safeBandMax,
    );
    const attempt = attemptPinUnlock(pin, { pressureBand: band });
    if (attempt.unlocked) {
      obj.active = true;
      state.puzzle.unlockedPins = level.pins.filter((p) => p.unlocked).length;
      state.puzzle.objectivesComplete =
        state.puzzle.unlockedPins >= level.pins.length;
    }
    level.lastFeedback = attempt.reason;
    return { ok: attempt.unlocked, message: attempt.reason };
  }

  return { ok: false, message: 'Object is not interactive.' };
}
