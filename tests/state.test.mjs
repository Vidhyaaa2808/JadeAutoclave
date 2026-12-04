import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENES,
  createInitialGameState,
  createGameStateStore,
} from '../src/engine/state.js';

test('createInitialGameState validates levelId and sets defaults', () => {
  const s1 = createInitialGameState(1);
  assert.equal(s1.scene, SCENES.MENU);
  assert.equal(s1.levelId, 1);
  assert.equal(s1.puzzle.totalPins, 2);

  const s2 = createInitialGameState(2);
  assert.equal(s2.puzzle.totalPins, 3);

  assert.throws(() => createInitialGameState(6), /Invalid levelId/);
});

test('state store enforces explicit transitions and rejects incomplete win', () => {
  const store = createGameStateStore(1);
  assert.throws(() => store.pause(), /Cannot pause/);

  store.startLevel(1);
  assert.equal(store.getState().scene, SCENES.PLAYING);

  store.pause();
  assert.equal(store.getState().scene, SCENES.PAUSED);

  store.resume();
  assert.equal(store.getState().scene, SCENES.PLAYING);

  assert.throws(() => store.win(), /Cannot win before puzzle objectives are complete/);

  store.getState().puzzle.objectivesComplete = true;
  store.win();
  assert.equal(store.getState().scene, SCENES.WON);
});

test('state store records explicit failure reason on lose and resets cleanly', () => {
  const store = createGameStateStore(2);
  store.startLevel(2);

  assert.throws(() => store.lose(''), /failure reason is required/);

  store.lose('Autoclave overpressure');
  assert.equal(store.getState().scene, SCENES.LOST);
  assert.equal(store.getState().failureReason, 'Autoclave overpressure');

  const resetState = store.reset(2);
  assert.equal(resetState.scene, SCENES.MENU);
  assert.equal(resetState.failureReason, null);
  assert.equal(resetState.elapsedSeconds, 0);
});
