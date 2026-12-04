import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState } from '../src/engine/state.js';
import {
  createLevel5,
  updateLevel5,
  interactLevel5Object,
} from '../src/levels/level5.js';

test('createLevel5 configures 3 valves, 4 seals, 3 arms, and 3 counterweights', () => {
  const level = createLevel5();
  assert.equal(level.id, 5);
  assert.equal(level.valves.length, 3);
  assert.equal(level.pins.length, 4);
  assert.equal(level.epicycleArms.length, 3);
  assert.equal(level.counterweights.length, 3);
});

test('Level 5 completes when all 4 seals unlock in order under safe pressure and timing', () => {
  const level = createLevel5();
  const state = createInitialGameState(2);
  state.puzzle.totalPins = 4;
  state.elapsedSeconds = 2.0;
  updateLevel5(level, state, 0);
  state.puzzle.pressure = 50;
  level.crystalTilt = 3;

  for (const sol of level.solenoids) {
    assert.equal(interactLevel5Object(level, state, sol).ok, true);
  }
  assert.equal(state.puzzle.unlockedPins, 4);
  assert.equal(state.puzzle.objectivesComplete, true);
});
