import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEpicycleArm,
  computeEpicyclePositions,
  renderEpicycleArm,
} from '../src/mechanics/epicycle.js';

test('computeEpicyclePositions returns deterministic joint and tip coordinates', () => {
  const arm = createEpicycleArm({
    id: 'arm-1',
    pivotX: 500,
    pivotY: 300,
    primaryLength: 100,
    secondaryLength: 50,
    primarySpeed: 1,
    secondarySpeed: -2,
    initialAngle: 0,
  });

  const atZero = computeEpicyclePositions(arm, 0);
  assert.equal(atZero.elbow.x, 600);
  assert.equal(atZero.elbow.y, 300);
  assert.equal(atZero.tip.x, 650);
  assert.equal(atZero.tip.y, 300);

  const atOne = computeEpicyclePositions(arm, 1);
  const d1 = Math.hypot(atOne.elbow.x - atOne.pivot.x, atOne.elbow.y - atOne.pivot.y);
  const d2 = Math.hypot(atOne.tip.x - atOne.elbow.x, atOne.tip.y - atOne.elbow.y);
  assert.ok(Math.abs(d1 - 100) < 1e-6);
  assert.ok(Math.abs(d2 - 50) < 1e-6);
});

test('renderEpicycleArm draws arm segments and joints cleanly', () => {
  const strokes = [];
  const arcs = [];
  const mockCtx = {
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    save: () => {},
    restore: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => strokes.push(1),
    arc: (...args) => arcs.push(args),
    fill: () => {},
  };

  const arm = createEpicycleArm({ id: 'arm-2', pivotX: 400, pivotY: 250 });
  renderEpicycleArm(mockCtx, arm, 0.5);

  assert.equal(strokes.length, 1);
  assert.equal(arcs.length, 3);
});
