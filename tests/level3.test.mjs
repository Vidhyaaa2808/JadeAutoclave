import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState } from '../src/engine/state.js';
import {
  createLevel3,
  updateLevel3,
  interactLevel3Object,
} from '../src/levels/level3.js';

test('createLevel3 configures moving platform, 2 epicycle arms, and 3 pins', () => {
  const level = createLevel3();
  assert.equal(level.id, 3);
  assert.equal(level.pins.length, 3);
  assert.equal(level.epicycleArms.length, 2);
  assert.ok(level.movingPlatform);
});

test('Level 3 moves platform and unlocks all 3 pins when pressure and timing align', () => {
  const level = createLevel3();
  const state = createInitialGameState(1);
  state.puzzle.totalPins = 3;

  state.elapsedSeconds = 2.0; // aligned with 4s cycle midpoint
  updateLevel3(level, state, 0);
  state.puzzle.pressure = 50;

  for (const sol of level.solenoids) {
    assert.equal(interactLevel3Object(level, state, sol).ok, true);
  }
  assert.equal(state.puzzle.unlockedPins, 3);
  assert.equal(state.puzzle.objectivesComplete, true);
});
