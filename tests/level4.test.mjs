import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState } from '../src/engine/state.js';
import {
  createLevel4,
  updateLevel4,
  interactLevel4Object,
} from '../src/levels/level4.js';

test('createLevel4 configures 4 sequential pins, 2 arms, and 2 counterweights', () => {
  const level = createLevel4();
  assert.equal(level.id, 4);
  assert.equal(level.pins.length, 4);
  assert.equal(level.epicycleArms.length, 2);
  assert.equal(level.counterweights.length, 2);
});

test('Level 4 enforces sequential pin order and completes when all 4 unlock', () => {
  const level = createLevel4();
  const state = createInitialGameState(2);
  state.puzzle.totalPins = 4;
  state.elapsedSeconds = 2.0;
  updateLevel4(level, state, 0);
  state.puzzle.pressure = 52;
  level.crystalTilt = 4;

  // Out-of-order attempt fails
  assert.equal(interactLevel4Object(level, state, level.solenoids[1]).ok, false);

  // In-order unlock succeeds
  for (const sol of level.solenoids) {
    assert.equal(interactLevel4Object(level, state, sol).ok, true);
  }
  assert.equal(state.puzzle.unlockedPins, 4);
  assert.equal(state.puzzle.objectivesComplete, true);
});
