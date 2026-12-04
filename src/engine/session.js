import { isWithinInteractRange, rectsOverlap, stepPlayerPhysics } from './physics.js';
import { SCENES } from './state.js';
import { createLevel1, interactLevel1Object, updateLevel1 } from '../levels/level1.js';
import { createLevel2, interactLevel2Object, updateLevel2 } from '../levels/level2.js';

/**
 * Coordinates active level lifecycle, win/lose evaluation, and instant restart.
 */
export function createGameSession({ stateStore }) {
  let level = createLevel1();

  const loadLevel = (levelId) => {
    level = levelId === 2 ? createLevel2() : createLevel1();
    return level;
  };

  const start = (levelId = 1) => {
    stateStore.startLevel(levelId);
    return loadLevel(levelId);
  };

  const restart = () => {
    const currentId = stateStore.getState().levelId;
    return start(currentId);
  };

  const step = (dt, movementInput = {}) => {
    const state = stateStore.getState();
    if (state.scene !== SCENES.PLAYING) {
      return state.scene;
    }

    state.elapsedSeconds += dt;
    stepPlayerPhysics(state.player, movementInput, level.platforms, dt);

    if (level.id === 1) {
      updateLevel1(level, state, dt);
    } else {
      updateLevel2(level, state, dt);
    }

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
      stateStore.win();
    }

    return state.scene;
  };

  const interactWithObject = (obj) => {
    const state = stateStore.getState();
    if (state.scene !== SCENES.PLAYING) {
      return { ok: false, message: 'Game is not active.' };
    }
    if (level.id === 1) {
      return interactLevel1Object(level, state, obj);
    }
    return interactLevel2Object(level, state, obj);
  };

  const interactNearest = () => {
    const state = stateStore.getState();
    const candidates = [...level.valves, ...level.solenoids];
    const target = candidates.find((obj) => isWithinInteractRange(state.player, obj));
    return interactWithObject(target);
  };

  return {
    getLevel: () => level,
    start,
    restart,
    step,
    interactWithObject,
    interactNearest,
  };
}
