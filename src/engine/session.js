import { isWithinInteractRange, rectsOverlap, stepPlayerPhysics } from './physics.js';
import { SCENES } from './state.js';
import { createLevel1, interactLevel1Object, updateLevel1 } from '../levels/level1.js';
import { createLevel2, interactLevel2Object, updateLevel2 } from '../levels/level2.js';
import { createLevel3, interactLevel3Object, updateLevel3 } from '../levels/level3.js';
import { createLevel4, interactLevel4Object, updateLevel4 } from '../levels/level4.js';
import { createLevel5, interactLevel5Object, updateLevel5 } from '../levels/level5.js';

const LEVEL_REGISTRY = {
  1: { create: createLevel1, update: updateLevel1, interact: interactLevel1Object },
  2: { create: createLevel2, update: updateLevel2, interact: interactLevel2Object },
  3: { create: createLevel3, update: updateLevel3, interact: interactLevel3Object },
  4: { create: createLevel4, update: updateLevel4, interact: interactLevel4Object },
  5: { create: createLevel5, update: updateLevel5, interact: interactLevel5Object },
};

/**
 * Coordinates 5-level lifecycle, progression unlocking, win/lose evaluation,
 * and instant restart.
 */
export function createGameSession({ stateStore }) {
  let level = createLevel1();
  let unlockedLevel = 1;
  const completedLevels = new Set();

  const loadLevel = (levelId) => {
    const entry = LEVEL_REGISTRY[levelId] || LEVEL_REGISTRY[1];
    level = entry.create();
    return level;
  };

  const start = (levelId = 1) => {
    if (levelId > unlockedLevel) {
      throw new Error(`Level ${levelId} is locked (unlocked up to ${unlockedLevel}).`);
    }
    stateStore.startLevel(levelId);
    return loadLevel(levelId);
  };

  const restart = () => {
    const currentId = stateStore.getState().levelId;
    return start(currentId);
  };

  const advanceToNextLevel = () => {
    const currentId = stateStore.getState().levelId;
    if (currentId >= 5) {
      return start(1);
    }
    return start(currentId + 1);
  };

  const step = (dt, movementInput = {}) => {
    const state = stateStore.getState();
    if (state.scene !== SCENES.PLAYING) {
      return state.scene;
    }

    state.elapsedSeconds += dt;
    stepPlayerPhysics(state.player, movementInput, level.platforms, dt);

    const entry = LEVEL_REGISTRY[level.id] || LEVEL_REGISTRY[1];
    entry.update(level, state, dt);

    if (state.puzzle.pressure >= 100) {
      stateStore.lose('Autoclave overpressure');
      return state.scene;
    }

    for (const cw of level.counterweights) {
      if (rectsOverlap(state.player, cw)) {
        stateStore.lose('Struck by cracking-stone counterweight');
        return state.scene;
      }
    }

    if (state.player.y > 720) {
      stateStore.lose('Fell from the imperial terrace');
      return state.scene;
    }

    if (state.puzzle.objectivesComplete) {
      completedLevels.add(level.id);
      if (level.id < 5 && unlockedLevel < level.id + 1) {
        unlockedLevel = level.id + 1;
      }
      stateStore.win();
    }

    return state.scene;
  };

  const interactWithObject = (obj) => {
    const state = stateStore.getState();
    if (state.scene !== SCENES.PLAYING) {
      return { ok: false, message: 'Game is not active.' };
    }
    const entry = LEVEL_REGISTRY[level.id] || LEVEL_REGISTRY[1];
    return entry.interact(level, state, obj);
  };

  const interactNearest = () => {
    const state = stateStore.getState();
    const candidates = [...level.valves, ...level.solenoids];
    const target = candidates.find((obj) => isWithinInteractRange(state.player, obj));
    return interactWithObject(target);
  };

  return {
    getLevel: () => level,
    getUnlockedLevel: () => unlockedLevel,
    getCompletedLevels: () => Array.from(completedLevels),
    getUnlockedLevel: () => unlockedLevel,
    getCompletedLevels: () => Array.from(completedLevels),
    isGameComplete: () => completedLevels.has(5),
    start,
    restart,
    advanceToNextLevel,
    step,
    interactWithObject,
    interactNearest,
  };
}
