import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateTimingWindow,
  evaluateArmAlignment,
  evaluateDualArmSync,
} from '../src/mechanics/timing.js';

test('evaluateTimingWindow produces deterministic hit and miss outcomes', () => {
  const hit = evaluateTimingWindow(2.0, 4, 0.5);
  assert.equal(hit.aligned, true);
  assert.equal(hit.distanceFromTarget, 0);

  const edgeHit = evaluateTimingWindow(6.4, 4, 0.5);
  assert.equal(edgeHit.aligned, true);

  const miss = evaluateTimingWindow(0.2, 4, 0.5);
  assert.equal(miss.aligned, false);
});

test('evaluateArmAlignment checks distance within tolerance', () => {
  assert.equal(evaluateArmAlignment({ x: 100, y: 100 }, { x: 120, y: 100 }, 30), true);
  assert.equal(evaluateArmAlignment({ x: 100, y: 100 }, { x: 150, y: 100 }, 30), false);
});

test('evaluateDualArmSync checks vertical alignment of two arm tips', () => {
  assert.equal(evaluateDualArmSync({ x: 100, y: 200 }, { x: 400, y: 220 }, 40), true);
  assert.equal(evaluateDualArmSync({ x: 100, y: 200 }, { x: 400, y: 300 }, 40), false);
});
