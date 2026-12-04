import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, createGameStateStore } from '../src/engine/state.js';
import { createGameSession } from '../src/engine/session.js';

test('createGameSession triggers win on objective completion and supports instant restart', () => {
  const store = createGameStateStore(1);
  const session = createGameSession({ stateStore: store });
  session.start(1);

  assert.equal(store.getState().scene, SCENES.PLAYING);
  store.getState().puzzle.objectivesComplete = true;
  session.step(0.016, {});
  assert.equal(store.getState().scene, SCENES.WON);

  session.restart();
  assert.equal(store.getState().scene, SCENES.PLAYING);
  assert.equal(store.getState().puzzle.objectivesComplete, false);
  assert.equal(store.getState().elapsedSeconds, 0);
});

test('createGameSession triggers lose on overpressure or counterweight collision', () => {
  const store = createGameStateStore(1);
  const session = createGameSession({ stateStore: store });
  session.start(1);
  store.getState().puzzle.objectivesComplete = true;
  session.step(0, {});
  session.advanceToNextLevel(); // unlocks and starts Level 2

  store.getState().puzzle.pressure = 100;
  session.step(0, {});
  assert.equal(store.getState().scene, SCENES.LOST);
  assert.match(store.getState().failureReason, /overpressure/i);

  session.restart();
  const cw = session.getLevel().counterweights[0];
  store.getState().player.x = cw.x;
  store.getState().player.y = cw.y;
  session.step(0, {});
  assert.equal(store.getState().scene, SCENES.LOST);
  assert.match(store.getState().failureReason, /counterweight/i);
});

test('createGameSession enforces 5-level unlocking and progression', () => {
  const store = createGameStateStore(1);
  const session = createGameSession({ stateStore: store });

  assert.throws(() => session.start(2), /Level 2 is locked/);
  session.start(1);

  for (let lvl = 1; lvl <= 5; lvl++) {
    assert.equal(session.getLevel().id, lvl);
    store.getState().puzzle.objectivesComplete = true;
    session.step(0, {});
    assert.equal(store.getState().scene, SCENES.WON);
    if (lvl < 5) {
      session.advanceToNextLevel();
    }
  }

  assert.equal(session.getUnlockedLevel(), 5);
  assert.equal(session.isGameComplete(), true);
});
