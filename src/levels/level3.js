import { OBJECT_TYPES, createInteractiveObject } from '../entities/objects.js';
import { cycleSteamValve, evaluatePressureBand, stepAutoclavePressure } from '../mechanics/autoclave.js';
import { createEpicycleArm } from '../mechanics/epicycle.js';
import { attemptPinUnlock, createPinLock } from '../mechanics/pinlock.js';
import { evaluateTimingWindow } from '../mechanics/timing.js';

/**
 * Creates Level 3 (Mechanical Garden): moving platforms, 2 epicycle arms,
 * 2 steam valves, and 3 coordinated solenoid pins.
 */
export function createLevel3() {
  const movingPlatform = createInteractiveObject({
    id: 'l3-moving-1',
    type: OBJECT_TYPES.PLATFORM,
    x: 420,
    y: 440,
    width: 180,
    height: 22,
  });
  movingPlatform.baseX = 420;
  movingPlatform.amplitudeX = 110;
  movingPlatform.speed = 1.2;

  const platforms = [
    createInteractiveObject({ id: 'l3-floor', type: OBJECT_TYPES.PLATFORM, x: 0, y: 580, width: 1280, height: 140 }),
    createInteractiveObject({ id: 'l3-left', type: OBJECT_TYPES.PLATFORM, x: 100, y: 480, width: 220, height: 24 }),
    movingPlatform,
    createInteractiveObject({ id: 'l3-right', type: OBJECT_TYPES.PLATFORM, x: 820, y: 360, width: 280, height: 24 }),
  ];

  const valves = [
    createInteractiveObject({ id: 'l3-valve-1', type: OBJECT_TYPES.VALVE, x: 120, y: 536, width: 40, height: 44, label: 'Garden Valve A' }),
    createInteractiveObject({ id: 'l3-valve-2', type: OBJECT_TYPES.VALVE, x: 1080, y: 536, width: 40, height: 44, label: 'Garden Valve B' }),
  ];

  const solenoids = [
    createInteractiveObject({ id: 'l3-sol-1', type: OBJECT_TYPES.SOLENOID, x: 190, y: 436, width: 40, height: 44, label: 'Garden Node I' }),
    createInteractiveObject({ id: 'l3-sol-2', type: OBJECT_TYPES.SOLENOID, x: 490, y: 396, width: 40, height: 44, label: 'Garden Node II' }),
    createInteractiveObject({ id: 'l3-sol-3', type: OBJECT_TYPES.SOLENOID, x: 940, y: 316, width: 40, height: 44, label: 'Garden Node III' }),
  ];

  const pins = [
    createPinLock({ id: 'l3-sol-1', requiredBand: 'safe', requireTimingWindow: false }),
    createPinLock({ id: 'l3-sol-2', requiredBand: 'safe', requireTimingWindow: true }),
    createPinLock({ id: 'l3-sol-3', requiredBand: 'safe', requireTimingWindow: true }),
  ];

  const epicycleArms = [
    createEpicycleArm({ id: 'l3-arm-1', pivotX: 380, pivotY: 220, primaryLength: 80, secondaryLength: 45, primarySpeed: 1.15, secondarySpeed: -2.2 }),
    createEpicycleArm({ id: 'l3-arm-2', pivotX: 780, pivotY: 200, primaryLength: 85, secondaryLength: 48, primarySpeed: -1.05, secondarySpeed: 2.3 }),
  ];

  return {
    id: 3,
    name: 'Mechanical Garden',
    environment: 'mechanical_garden',
    fogDensity: 0.18,
    platforms,
    movingPlatform,
    valves,
    solenoids,
    pins,
    epicycleArms,
    counterweights: [],
    crystalTilt: 0,
    lastFeedback: 'Ride the moving terrace, keep pressure 40–65, and time Nodes II & III.',
  };
}

/**
 * Advances Level 3 simulation: pressure, moving platform, and timing window.
 */
export function updateLevel3(level, state, dt) {
  state.puzzle.safeBandMin = 40;
  state.puzzle.safeBandMax = 65;
  const band = stepAutoclavePressure(state.puzzle, level.valves, dt);

  const mp = level.movingPlatform;
  if (mp) {
    mp.x = mp.baseX + Math.sin(state.elapsedSeconds * mp.speed) * mp.amplitudeX;
    // Keep Node II anchored on the moving platform
    level.solenoids[1].x = mp.x + mp.width / 2 - level.solenoids[1].width / 2;
  }

  const timing = evaluateTimingWindow(state.elapsedSeconds, 4, 0.7);
  return { band, timing };
}

/**
 * Handles player interaction with Level 3 valves and solenoids.
 */
export function interactLevel3Object(level, state, obj) {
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
    const timingAligned = evaluateTimingWindow(state.elapsedSeconds, 4, 0.7).aligned;
    const attempt = attemptPinUnlock(pin, {
      pressureBand: band,
      crystalBalanced: true,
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
