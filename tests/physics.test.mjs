import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rectsOverlap,
  isWithinInteractRange,
  stepPlayerPhysics,
} from '../src/engine/physics.js';

test('rectsOverlap and isWithinInteractRange detect bounds accurately', () => {
  assert.equal(
    rectsOverlap({ x: 0, y: 0, width: 20, height: 20 }, { x: 10, y: 10, width: 20, height: 20 }),
    true,
  );
  assert.equal(
    rectsOverlap({ x: 0, y: 0, width: 20, height: 20 }, { x: 25, y: 0, width: 20, height: 20 }),
    false,
  );

  const player = { x: 100, y: 100, width: 32, height: 48 };
  const nearObj = { x: 130, y: 110, width: 32, height: 32 };
  const farObj = { x: 400, y: 110, width: 32, height: 32 };
  assert.equal(isWithinInteractRange(player, nearObj), true);
  assert.equal(isWithinInteractRange(player, farObj), false);
});

test('stepPlayerPhysics lands player on solid platform and supports jumping', () => {
  const player = { x: 100, y: 400, vx: 0, vy: 0, width: 32, height: 48, onGround: false };
  const floor = [{ x: 0, y: 500, width: 1280, height: 40 }];

  for (let i = 0; i < 60; i++) {
    stepPlayerPhysics(player, {}, floor, 1 / 60);
  }

  assert.equal(player.y, 500 - 48);
  assert.equal(player.onGround, true);
  assert.equal(player.vy, 0);

  stepPlayerPhysics(player, { jump: true, right: true }, floor, 1 / 60);
  assert.equal(player.onGround, false);
  assert.ok(player.vy < 0);
  assert.ok(player.x > 100);
});
