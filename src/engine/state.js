export const SCENES = Object.freeze({
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  WON: 'won',
  LOST: 'lost',
});

const LEVEL_PIN_COUNTS = Object.freeze({
  1: 2,
  2: 3,
  3: 3,
  4: 4,
  5: 4,
});

/**
 * Creates a clean initial game state for the given level ID (1 to 5).
 */
export function createInitialGameState(levelId = 1) {
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > 5) {
    throw new Error(`Invalid levelId: ${levelId}. Expected 1..5.`);
  }

  return {
    scene: SCENES.MENU,
    levelId,
    elapsedSeconds: 0,
    failureReason: null,
    player: {
      x: 120,
      y: 520,
      vx: 0,
      vy: 0,
      width: 32,
      height: 48,
      onGround: false,
    },
    puzzle: {
      pressure: 0,
      safeBandMin: 35,
      safeBandMax: 70,
      objectivesComplete: false,
      unlockedPins: 0,
      totalPins: LEVEL_PIN_COUNTS[levelId],
    },
  };
}

/**
 * Centralized state store with explicit, validated scene transitions.
 */
export function createGameStateStore(initialLevelId = 1) {
  let state = createInitialGameState(initialLevelId);

  const getState = () => state;

  const startLevel = (levelId = state.levelId) => {
    state = createInitialGameState(levelId);
    state.scene = SCENES.PLAYING;
    return state;
  };

  const pause = () => {
    if (state.scene !== SCENES.PLAYING) {
      throw new Error(`Cannot pause from scene "${state.scene}".`);
    }
    state.scene = SCENES.PAUSED;
    return state;
  };

  const resume = () => {
    if (state.scene !== SCENES.PAUSED) {
      throw new Error(`Cannot resume from scene "${state.scene}".`);
    }
    state.scene = SCENES.PLAYING;
    return state;
  };

  const win = () => {
    if (state.scene !== SCENES.PLAYING) {
      throw new Error(`Cannot win from scene "${state.scene}".`);
    }
    if (!state.puzzle.objectivesComplete) {
      throw new Error('Cannot win before puzzle objectives are complete.');
    }
    state.scene = SCENES.WON;
    return state;
  };

  const lose = (reason) => {
    if (state.scene !== SCENES.PLAYING) {
      throw new Error(`Cannot lose from scene "${state.scene}".`);
    }
    if (!reason || typeof reason !== 'string') {
      throw new Error('A non-empty failure reason is required.');
    }
    state.failureReason = reason;
    state.scene = SCENES.LOST;
    return state;
  };

  const reset = (levelId = state.levelId) => {
    state = createInitialGameState(levelId);
    return state;
  };

  return {
    getState,
    startLevel,
    pause,
    resume,
    win,
    lose,
    reset,
  };
}
