import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState } from '../src/engine/state.js';
import {
  createLevel2,
  updateLevel2,
  interactLevel2Object,
} from '../src/levels/level2.js';

test('createLevel2 configures 3 pins, counterweights, epicycle arm, and fog', () => {
  const level = createLevel2();
  assert.equal(level.id, 2);
  assert.equal(level.pins.length, 3);
  assert.equal(level.counterweights.length, 2);
  assert.equal(level.epicycleArms.length, 1);
  assert.ok(level.fogDensity > 0.2);
});

test('Level 2 updates counterweights and unlocks all 3 pins when conditions align', () => {
  const level = createLevel2();
  const state = createInitialGameState(2);

  state.elapsedSeconds = 2.0; // aligned with 4s cycle midpoint
  updateLevel2(level, state, 0);
  state.puzzle.pressure = 52; // inside 42-62 safe band
  level.crystalTilt = 5;

  for (const sol of level.solenoids) {
    assert.equal(interactLevel2Object(level, state, sol).ok, true);
  }
  assert.equal(state.puzzle.unlockedPins, 3);
  assert.equal(state.puzzle.objectivesComplete, true);
});
