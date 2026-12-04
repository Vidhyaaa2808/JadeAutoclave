import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESSURE_BANDS,
  evaluatePressureBand,
  cycleSteamValve,
  stepAutoclavePressure,
} from '../src/mechanics/autoclave.js';

test('evaluatePressureBand classifies low, safe, high, and overpressure', () => {
  assert.equal(evaluatePressureBand(20, 35, 70), PRESSURE_BANDS.LOW);
  assert.equal(evaluatePressureBand(50, 35, 70), PRESSURE_BANDS.SAFE);
  assert.equal(evaluatePressureBand(85, 35, 70), PRESSURE_BANDS.HIGH);
  assert.equal(evaluatePressureBand(100, 35, 70), PRESSURE_BANDS.OVERPRESSURE);
});

test('cycleSteamValve and stepAutoclavePressure update simulated pressure', () => {
  const valve = { id: 'v1', active: false };
  const puzzle = { pressure: 30, safeBandMin: 35, safeBandMax: 70 };

  const opened = cycleSteamValve(valve, puzzle);
  assert.equal(opened.active, true);
  assert.equal(opened.pressure, 42);
  assert.equal(opened.band, PRESSURE_BANDS.SAFE);

  const bandAfterStep = stepAutoclavePressure(puzzle, [valve], 1);
  assert.equal(puzzle.pressure, 50);
  assert.equal(bandAfterStep, PRESSURE_BANDS.SAFE);

  const closed = cycleSteamValve(valve, puzzle);
  assert.equal(closed.active, false);
  assert.equal(closed.pressure, 42);
});
