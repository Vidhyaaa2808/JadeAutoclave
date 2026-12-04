import { OBJECT_TYPES, createInteractiveObject } from '../entities/objects.js';
import { cycleSteamValve, evaluatePressureBand, stepAutoclavePressure } from '../mechanics/autoclave.js';
import { createEpicycleArm } from '../mechanics/epicycle.js';
import { attemptPinUnlock, createPinLock, evaluateCrystalBalance } from '../mechanics/pinlock.js';
import { evaluateTimingWindow } from '../mechanics/timing.js';

/**
 * Creates Level 2 (Advanced Challenge): multi-solenoid coordination,
 * moving cracking-stone counterweights, drifting fog, and epicycle timing.
 */
export function createLevel2() {
  const platforms = [
    createInteractiveObject({ id: 'l2-floor', type: OBJECT_TYPES.PLATFORM, x: 0, y: 580, width: 1280, height: 140 }),
    createInteractiveObject({ id: 'l2-left', type: OBJECT_TYPES.PLATFORM, x: 140, y: 470, width: 220, height: 24 }),
    createInteractiveObject({ id: 'l2-mid', type: OBJECT_TYPES.PLATFORM, x: 480, y: 390, width: 280, height: 24 }),
    createInteractiveObject({ id: 'l2-right', type: OBJECT_TYPES.PLATFORM, x: 880, y: 310, width: 240, height: 24 }),
  ];

  const valves = [
    createInteractiveObject({ id: 'l2-valve-1', type: OBJECT_TYPES.VALVE, x: 90, y: 536, width: 40, height: 44, label: 'Primary Valve' }),
    createInteractiveObject({ id: 'l2-valve-2', type: OBJECT_TYPES.VALVE, x: 1120, y: 536, width: 40, height: 44, label: 'Auxiliary Valve' }),
  ];

  const solenoids = [
    createInteractiveObject({ id: 'l2-sol-1', type: OBJECT_TYPES.SOLENOID, x: 230, y: 426, width: 40, height: 44, label: 'Solenoid I' }),
    createInteractiveObject({ id: 'l2-sol-2', type: OBJECT_TYPES.SOLENOID, x: 600, y: 346, width: 40, height: 44, label: 'Solenoid II' }),
    createInteractiveObject({ id: 'l2-sol-3', type: OBJECT_TYPES.SOLENOID, x: 980, y: 266, width: 40, height: 44, label: 'Solenoid III' }),
  ];

  const pins = [
    createPinLock({ id: 'l2-sol-1', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: false }),
    createPinLock({ id: 'l2-sol-2', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
    createPinLock({ id: 'l2-sol-3', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
  ];

  const epicycleArms = [
    createEpicycleArm({
      id: 'l2-arm-1',
      pivotX: 640,
      pivotY: 200,
      primaryLength: 95,
      secondaryLength: 55,
      primarySpeed: 1.25,
      secondarySpeed: -2.6,
    }),
  ];

  const counterweights = [
    { id: 'cw-1', x: 410, baseY: 340, y: 340, width: 44, height: 56, amplitude: 90, speed: 1.8, phase: 0 },
    { id: 'cw-2', x: 800, baseY: 300, y: 300, width: 44, height: 56, amplitude: 100, speed: 2.1, phase: 1.4 },
  ];

  return {
    id: 2,
    name: 'Jade Orrery — Advanced Challenge',
    fogDensity: 0.28,
    platforms,
    valves,
    solenoids,
    pins,
    epicycleArms,
    counterweights,
    crystalTilt: 0,
    lastFeedback: 'Coordinate valves (42–62), crystal balance, and timing window!',
  };
}

/**
 * Advances Level 2 simulation: tighter pressure band, counterweights, and crystal tilt.
 */
export function updateLevel2(level, state, dt) {
  state.puzzle.safeBandMin = 42;
  state.puzzle.safeBandMax = 62;
  const band = stepAutoclavePressure(state.puzzle, level.valves, dt);

  for (const cw of level.counterweights) {
    cw.y = cw.baseY + Math.sin(state.elapsedSeconds * cw.speed + cw.phase) * cw.amplitude;
  }

  level.crystalTilt = Math.sin(state.elapsedSeconds * 1.1) * 10;
  const timing = evaluateTimingWindow(state.elapsedSeconds, 4, 0.65);

  return { band, timing };
}

/**
 * Handles player interaction with a Level 2 valve or solenoid.
 */
export function interactLevel2Object(level, state, obj) {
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
    const crystalBalanced = evaluateCrystalBalance(level.crystalTilt);
    const timingAligned = evaluateTimingWindow(state.elapsedSeconds, 4, 0.65).aligned;

    const attempt = attemptPinUnlock(pin, {
      pressureBand: band,
      crystalBalanced,
      timingAligned,
    });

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
