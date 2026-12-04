import { OBJECT_TYPES, createInteractiveObject } from '../entities/objects.js';
import { cycleSteamValve, evaluatePressureBand, stepAutoclavePressure } from '../mechanics/autoclave.js';
import { createEpicycleArm } from '../mechanics/epicycle.js';
import {
  attemptSequentialPinUnlock,
  createPinLock,
  evaluateCrystalBalance,
} from '../mechanics/pinlock.js';
import { evaluateTimingWindow } from '../mechanics/timing.js';

/**
 * Creates Level 5 (Imperial Final Challenge): 3 steam valves, 4 sequential
 * solenoids, 3 epicycle arms, 3 moving counterweights, and strict safe band (45–58).
 */
export function createLevel5() {
  const platforms = [
    createInteractiveObject({ id: 'l5-floor', type: OBJECT_TYPES.PLATFORM, x: 0, y: 580, width: 1280, height: 140 }),
    createInteractiveObject({ id: 'l5-p1', type: OBJECT_TYPES.PLATFORM, x: 80, y: 480, width: 180, height: 24 }),
    createInteractiveObject({ id: 'l5-p2', type: OBJECT_TYPES.PLATFORM, x: 350, y: 400, width: 180, height: 24 }),
    createInteractiveObject({ id: 'l5-p3', type: OBJECT_TYPES.PLATFORM, x: 640, y: 320, width: 180, height: 24 }),
    createInteractiveObject({ id: 'l5-p4', type: OBJECT_TYPES.PLATFORM, x: 940, y: 240, width: 220, height: 24 }),
  ];

  const valves = [
    createInteractiveObject({ id: 'l5-valve-1', type: OBJECT_TYPES.VALVE, x: 70, y: 536, width: 40, height: 44, label: 'Sanctum Valve I' }),
    createInteractiveObject({ id: 'l5-valve-2', type: OBJECT_TYPES.VALVE, x: 610, y: 536, width: 40, height: 44, label: 'Sanctum Valve II' }),
    createInteractiveObject({ id: 'l5-valve-3', type: OBJECT_TYPES.VALVE, x: 1140, y: 536, width: 40, height: 44, label: 'Sanctum Valve III' }),
  ];

  const solenoids = [
    createInteractiveObject({ id: 'l5-sol-1', type: OBJECT_TYPES.SOLENOID, x: 150, y: 436, width: 40, height: 44, label: 'Imperial Seal I' }),
    createInteractiveObject({ id: 'l5-sol-2', type: OBJECT_TYPES.SOLENOID, x: 420, y: 356, width: 40, height: 44, label: 'Imperial Seal II' }),
    createInteractiveObject({ id: 'l5-sol-3', type: OBJECT_TYPES.SOLENOID, x: 710, y: 276, width: 40, height: 44, label: 'Imperial Seal III' }),
    createInteractiveObject({ id: 'l5-sol-4', type: OBJECT_TYPES.SOLENOID, x: 1030, y: 196, width: 40, height: 44, label: 'Imperial Seal IV' }),
  ];

  const pins = [
    createPinLock({ id: 'l5-sol-1', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
    createPinLock({ id: 'l5-sol-2', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
    createPinLock({ id: 'l5-sol-3', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
    createPinLock({ id: 'l5-sol-4', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
  ];

  const epicycleArms = [
    createEpicycleArm({ id: 'l5-arm-1', pivotX: 290, pivotY: 180, primaryLength: 85, secondaryLength: 45, primarySpeed: 1.45, secondarySpeed: -2.8 }),
    createEpicycleArm({ id: 'l5-arm-2', pivotX: 600, pivotY: 160, primaryLength: 90, secondaryLength: 48, primarySpeed: -1.45, secondarySpeed: 2.8 }),
    createEpicycleArm({ id: 'l5-arm-3', pivotX: 900, pivotY: 150, primaryLength: 85, secondaryLength: 45, primarySpeed: 1.5, secondarySpeed: -2.9 }),
  ];

  const counterweights = [
    { id: 'l5-cw-1', x: 280, baseY: 320, y: 320, width: 44, height: 56, amplitude: 100, speed: 2.1, phase: 0 },
    { id: 'l5-cw-2', x: 560, baseY: 280, y: 280, width: 44, height: 56, amplitude: 110, speed: 2.4, phase: 1.2 },
    { id: 'l5-cw-3', x: 860, baseY: 250, y: 250, width: 44, height: 56, amplitude: 105, speed: 2.2, phase: 2.4 },
  ];

  return {
    id: 5,
    name: 'Imperial Final Challenge',
    environment: 'imperial_sanctum',
    fogDensity: 0.38,
    platforms,
    valves,
    solenoids,
    pins,
    epicycleArms,
    counterweights,
    crystalTilt: 0,
    lastFeedback: 'Final Trial: Unlock Seals I→IV (Pressure 45–58, Balance & Timing).',
  };
}

/**
 * Advances Level 5 simulation.
 */
export function updateLevel5(level, state, dt) {
  state.puzzle.safeBandMin = 45;
  state.puzzle.safeBandMax = 58;
  const band = stepAutoclavePressure(state.puzzle, level.valves, dt);

  for (const cw of level.counterweights) {
    cw.y = cw.baseY + Math.sin(state.elapsedSeconds * cw.speed + cw.phase) * cw.amplitude;
  }
  level.crystalTilt = Math.sin(state.elapsedSeconds * 1.35) * 12;
  const timing = evaluateTimingWindow(state.elapsedSeconds, 4, 0.5);

  return { band, timing };
}

/**
 * Handles player interaction with Level 5 valves and sequential solenoids.
 */
export function interactLevel5Object(level, state, obj) {
  if (!obj) {
    return { ok: false, message: 'Nothing to interact with.' };
  }

  if (obj.type === OBJECT_TYPES.VALVE) {
    const result = cycleSteamValve(obj, state.puzzle);
    level.lastFeedback = `Valve ${result.active ? 'OPEN' : 'CLOSED'} — Pressure ${Math.round(result.pressure)} (${result.band.toUpperCase()})`;
    return { ok: true, message: level.lastFeedback };
  }

  if (obj.type === OBJECT_TYPES.SOLENOID) {
    const idx = level.pins.findIndex((p) => p.id === obj.id);
    if (idx === -1) {
      return { ok: false, message: 'Unlinked solenoid.' };
    }

    const band = evaluatePressureBand(
      state.puzzle.pressure,
      state.puzzle.safeBandMin,
      state.puzzle.safeBandMax,
    );
    const crystalBalanced = evaluateCrystalBalance(level.crystalTilt);
    const timingAligned = evaluateTimingWindow(state.elapsedSeconds, 4, 0.5).aligned;

    const attempt = attemptSequentialPinUnlock(level.pins, idx, {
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
