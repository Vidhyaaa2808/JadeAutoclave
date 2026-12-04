import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, createGameStateStore } from '../src/engine/state.js';
import { createGameSession } from '../src/engine/session.js';

test('end-to-end progression from Level 1 through Level 2 and restart', () => {
  const store = createGameStateStore(1);
  const session = createGameSession({ stateStore: store });

  // Level 1 start -> pause -> resume -> complete -> WON
  session.start(1);
  assert.equal(store.getState().scene, SCENES.PLAYING);
  store.pause();
  assert.equal(store.getState().scene, SCENES.PAUSED);
  store.resume();

  const l1 = session.getLevel();
  session.interactWithObject(l1.valves[0]);
  for (let i = 0; i < 60; i++) {
    session.step(0.05, {});
  }
  for (const sol of l1.solenoids) {
    assert.equal(session.interactWithObject(sol).ok, true);
  }
  session.step(0.016, {});
  assert.equal(store.getState().scene, SCENES.WON);

  // Level 2 start -> complete -> WON -> restart
  session.start(2);
  const l2 = session.getLevel();
  store.getState().elapsedSeconds = 2.0;
  session.step(0, {});
  store.getState().puzzle.pressure = 52;
  l2.crystalTilt = 0;

  for (const sol of l2.solenoids) {
    assert.equal(session.interactWithObject(sol).ok, true);
  }
  session.step(0, {});
  assert.equal(store.getState().scene, SCENES.WON);

  session.restart();
  assert.equal(store.getState().scene, SCENES.PLAYING);
  assert.equal(store.getState().levelId, 2);
  assert.equal(store.getState().puzzle.unlockedPins, 0);
});
