import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState } from '../src/engine/state.js';
import {
  createLevel1,
  updateLevel1,
  interactLevel1Object,
} from '../src/levels/level1.js';

test('createLevel1 configures two-node autoclave with no counterweights', () => {
  const level = createLevel1();
  assert.equal(level.id, 1);
  assert.equal(level.pins.length, 2);
  assert.equal(level.counterweights.length, 0);
  assert.equal(level.valves.length, 1);
  assert.equal(level.solenoids.length, 2);
});

test('Level 1 is completable by cycling valve into safe band and unlocking both pins', () => {
  const level = createLevel1();
  const state = createInitialGameState(1);

  // Attempting to unlock at 0 pressure fails
  const early = interactLevel1Object(level, state, level.solenoids[0]);
  assert.equal(early.ok, false);

  // Open valve and step until pressure is in safe band (35-70)
  interactLevel1Object(level, state, level.valves[0]);
  updateLevel1(level, state, 3.0);
  assert.ok(state.puzzle.pressure >= 35 && state.puzzle.pressure <= 70);

  // Unlock both pins
  assert.equal(interactLevel1Object(level, state, level.solenoids[0]).ok, true);
  assert.equal(interactLevel1Object(level, state, level.solenoids[1]).ok, true);
  assert.equal(state.puzzle.unlockedPins, 2);
  assert.equal(state.puzzle.objectivesComplete, true);
});
