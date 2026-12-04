import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPinLock,
  evaluateCrystalBalance,
  attemptPinUnlock,
  attemptSequentialPinUnlock,
} from '../src/mechanics/pinlock.js';

test('evaluateCrystalBalance checks tilt threshold', () => {
  assert.equal(evaluateCrystalBalance(0), true);
  assert.equal(evaluateCrystalBalance(-15), true);
  assert.equal(evaluateCrystalBalance(18), false);
});

test('attemptPinUnlock enforces pressure, balance, and timing conditions', () => {
  const pin = createPinLock({
    id: 'pin-1',
    requiredBand: 'safe',
    requireCrystalBalanced: true,
    requireTimingWindow: true,
  });

  const lowFail = attemptPinUnlock(pin, {
    pressureBand: 'low',
    crystalBalanced: true,
    timingAligned: true,
  });
  assert.equal(lowFail.unlocked, false);
  assert.match(lowFail.reason, /safe band/);

  const tiltFail = attemptPinUnlock(pin, {
    pressureBand: 'safe',
    crystalBalanced: false,
    timingAligned: true,
  });
  assert.equal(tiltFail.unlocked, false);
  assert.match(tiltFail.reason, /balance/);

  const timingFail = attemptPinUnlock(pin, {
    pressureBand: 'safe',
    crystalBalanced: true,
    timingAligned: false,
  });
  assert.equal(timingFail.unlocked, false);
  assert.match(timingFail.reason, /timing window/);

  const success = attemptPinUnlock(pin, {
    pressureBand: 'safe',
    crystalBalanced: true,
    timingAligned: true,
  });
  assert.equal(success.unlocked, true);
  assert.equal(pin.unlocked, true);
});

test('attemptSequentialPinUnlock enforces strict pin order', () => {
  const pins = [
    createPinLock({ id: 'p1' }),
    createPinLock({ id: 'p2' }),
  ];

  const outOfOrder = attemptSequentialPinUnlock(pins, 1, { pressureBand: 'safe' });
  assert.equal(outOfOrder.unlocked, false);
  assert.match(outOfOrder.reason, /Pin 1 before Pin 2/);

  assert.equal(attemptSequentialPinUnlock(pins, 0, { pressureBand: 'safe' }).unlocked, true);
  assert.equal(attemptSequentialPinUnlock(pins, 1, { pressureBand: 'safe' }).unlocked, true);
});
