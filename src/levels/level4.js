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
 * Creates Level 4 (Celestial Trial): 4 sequential solenoids, 2 epicycle arms,
 * 2 moving counterweights, dense fog, and tighter safe band (44–60).
 */
export function createLevel4() {
  const platforms = [
    createInteractiveObject({ id: 'l4-floor', type: OBJECT_TYPES.PLATFORM, x: 0, y: 580, width: 1280, height: 140 }),
    createInteractiveObject({ id: 'l4-p1', type: OBJECT_TYPES.PLATFORM, x: 100, y: 480, width: 200, height: 24 }),
    createInteractiveObject({ id: 'l4-p2', type: OBJECT_TYPES.PLATFORM, x: 380, y: 400, width: 200, height: 24 }),
    createInteractiveObject({ id: 'l4-p3', type: OBJECT_TYPES.PLATFORM, x: 680, y: 340, width: 200, height: 24 }),
    createInteractiveObject({ id: 'l4-p4', type: OBJECT_TYPES.PLATFORM, x: 960, y: 270, width: 220, height: 24 }),
  ];

  const valves = [
    createInteractiveObject({ id: 'l4-valve-1', type: OBJECT_TYPES.VALVE, x: 90, y: 536, width: 40, height: 44, label: 'Celestial Valve A' }),
    createInteractiveObject({ id: 'l4-valve-2', type: OBJECT_TYPES.VALVE, x: 1140, y: 536, width: 40, height: 44, label: 'Celestial Valve B' }),
  ];

  const solenoids = [
    createInteractiveObject({ id: 'l4-sol-1', type: OBJECT_TYPES.SOLENOID, x: 180, y: 436, width: 40, height: 44, label: 'Star Node I' }),
    createInteractiveObject({ id: 'l4-sol-2', type: OBJECT_TYPES.SOLENOID, x: 460, y: 356, width: 40, height: 44, label: 'Star Node II' }),
    createInteractiveObject({ id: 'l4-sol-3', type: OBJECT_TYPES.SOLENOID, x: 760, y: 296, width: 40, height: 44, label: 'Star Node III' }),
    createInteractiveObject({ id: 'l4-sol-4', type: OBJECT_TYPES.SOLENOID, x: 1050, y: 226, width: 40, height: 44, label: 'Star Node IV' }),
  ];

  const pins = [
    createPinLock({ id: 'l4-sol-1', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: false }),
    createPinLock({ id: 'l4-sol-2', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
    createPinLock({ id: 'l4-sol-3', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
    createPinLock({ id: 'l4-sol-4', requiredBand: 'safe', requireCrystalBalanced: true, requireTimingWindow: true }),
  ];

  const epicycleArms = [
    createEpicycleArm({ id: 'l4-arm-1', pivotX: 340, pivotY: 190, primaryLength: 85, secondaryLength: 45, primarySpeed: 1.35, secondarySpeed: -2.6 }),
    createEpicycleArm({ id: 'l4-arm-2', pivotX: 860, pivotY: 170, primaryLength: 90, secondaryLength: 48, primarySpeed: -1.35, secondarySpeed: 2.6 }),
  ];

  const counterweights = [
    { id: 'l4-cw-1', x: 320, baseY: 320, y: 320, width: 44, height: 56, amplitude: 95, speed: 2.0, phase: 0 },
    { id: 'l4-cw-2', x: 620, baseY: 280, y: 280, width: 44, height: 56, amplitude: 105, speed: 2.3, phase: 1.5 },
  ];

  return {
    id: 4,
    name: 'Celestial Trial',
    environment: 'celestial_trial',
    fogDensity: 0.34,
    platforms,
    valves,
    solenoids,
    pins,
    epicycleArms,
    counterweights,
    crystalTilt: 0,
    lastFeedback: 'Unlock Star Nodes I→IV in order (Pressure 44–60, Timing & Balance).',
  };
}

/**
 * Advances Level 4 simulation.
 */
export function updateLevel4(level, state, dt) {
  state.puzzle.safeBandMin = 44;
  state.puzzle.safeBandMax = 60;
  const band = stepAutoclavePressure(state.puzzle, level.valves, dt);

  for (const cw of level.counterweights) {
    cw.y = cw.baseY + Math.sin(state.elapsedSeconds * cw.speed + cw.phase) * cw.amplitude;
  }
  level.crystalTilt = Math.sin(state.elapsedSeconds * 1.25) * 11;
  const timing = evaluateTimingWindow(state.elapsedSeconds, 4, 0.55);

  return { band, timing };
}

/**
 * Handles player interaction with Level 4 valves and sequential solenoids.
 */
export function interactLevel4Object(level, state, obj) {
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
    const timingAligned = evaluateTimingWindow(state.elapsedSeconds, 4, 0.55).aligned;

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
