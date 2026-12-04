import test from 'node:test';
import assert from 'node:assert/strict';
import { clampDeltaSeconds, createGameLoop } from '../src/engine/loop.js';

test('clampDeltaSeconds bounds negative, NaN, and oversized deltas', () => {
  assert.equal(clampDeltaSeconds(-0.1, 0.05), 0);
  assert.equal(clampDeltaSeconds(Number.NaN, 0.05), 0);
  assert.equal(clampDeltaSeconds(0.016, 0.05), 0.016);
  assert.equal(clampDeltaSeconds(2.5, 0.05), 0.05);
});

test('createGameLoop prevents duplicate start and separates update/render', () => {
  let scheduled = [];
  let cancelled = [];
  let nextId = 1;
  const events = [];

  const loop = createGameLoop({
    maxDeltaSeconds: 0.05,
    onUpdate: (dt) => events.push(['update', dt]),
    onRender: () => events.push(['render']),
    requestFrame: (cb) => {
      const id = nextId++;
      scheduled.push({ id, cb });
      return id;
    },
    cancelFrame: (id) => {
      cancelled.push(id);
    },
  });

  assert.equal(loop.start(), true);
  assert.equal(loop.start(), false);
  assert.equal(scheduled.length, 1);

  scheduled[0].cb(1000);
  scheduled[1].cb(1016);
  scheduled[2].cb(5000);

  assert.deepEqual(events, [
    ['update', 0],
    ['render'],
    ['update', 0.016],
    ['render'],
    ['update', 0.05],
    ['render'],
  ]);

  assert.equal(loop.stop(), true);
  assert.equal(loop.isRunning(), false);
  assert.equal(cancelled.length, 1);
});
