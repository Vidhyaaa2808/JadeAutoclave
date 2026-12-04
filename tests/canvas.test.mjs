import test from 'node:test';
import assert from 'node:assert/strict';
import { computeViewportFit, mapClientToLogical } from '../src/engine/canvas.js';

test('computeViewportFit preserves 16:9 aspect ratio', () => {
  const wide = computeViewportFit(1920, 800, 1280, 720);
  assert.equal(wide.cssHeight, 800);
  assert.equal(wide.cssWidth, Math.floor((1280 * 800) / 720));

  const tall = computeViewportFit(640, 1000, 1280, 720);
  assert.equal(tall.cssWidth, 640);
  assert.equal(tall.cssHeight, 360);
});

test('mapClientToLogical converts client coordinates to logical coordinates', () => {
  const rect = { left: 100, top: 50, width: 640, height: 360 };
  const center = mapClientToLogical(420, 230, rect, 1280, 720);
  assert.equal(center.x, 640);
  assert.equal(center.y, 360);

  const origin = mapClientToLogical(100, 50, rect, 1280, 720);
  assert.equal(origin.x, 0);
  assert.equal(origin.y, 0);
});
