import test from 'node:test';
import assert from 'node:assert/strict';
import {
  renderImperialTerrace,
  renderMechanicalGarden,
  renderCelestialTrial,
  renderImperialSanctum,
} from '../src/render/environment.js';

test('renderImperialTerrace draws sky, silhouettes, pillars, and mist cleanly', () => {
  const calls = [];
  const mockCtx = {
    fillStyle: '',
    createLinearGradient: () => ({
      addColorStop: () => {},
    }),
    fillRect: (...args) => calls.push(['fillRect', ...args]),
    beginPath: () => calls.push(['beginPath']),
    moveTo: () => {},
    lineTo: () => {},
    closePath: () => {},
    fill: () => calls.push(['fill']),
  };

  renderImperialTerrace(mockCtx, {
    width: 1280,
    height: 720,
    timeSeconds: 1.5,
    fogDensity: 0.14,
  });

  const rectCalls = calls.filter((c) => c[0] === 'fillRect');
  assert.ok(rectCalls.length >= 10, 'Expected sky, pillars, terrace, and mist rects');
  assert.ok(calls.some((c) => c[0] === 'fill'), 'Expected mountain silhouette fill');
});

test('renderMechanicalGarden draws greenhouse arches, aqueducts, and mist', () => {
  const calls = [];
  const mockCtx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    createLinearGradient: () => ({ addColorStop: () => {} }),
    fillRect: (...args) => calls.push(['fillRect', ...args]),
    beginPath: () => {},
    arc: () => calls.push(['arc']),
    stroke: () => calls.push(['stroke']),
  };

  renderMechanicalGarden(mockCtx, { width: 1280, height: 720, timeSeconds: 1.0 });
  assert.equal(calls.filter((c) => c[0] === 'arc').length, 3);
  assert.ok(calls.filter((c) => c[0] === 'fillRect').length >= 4);
});

test('renderCelestialTrial draws astrolabe rings and celestial fog', () => {
  const calls = [];
  const mockCtx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    createLinearGradient: () => ({ addColorStop: () => {} }),
    fillRect: (...args) => calls.push(['fillRect', ...args]),
    beginPath: () => {},
    arc: () => calls.push(['arc']),
    stroke: () => calls.push(['stroke']),
  };

  renderCelestialTrial(mockCtx, { width: 1280, height: 720, timeSeconds: 2.0 });
  assert.equal(calls.filter((c) => c[0] === 'arc').length, 3);
  assert.ok(calls.filter((c) => c[0] === 'fillRect').length >= 3);
});

test('renderImperialSanctum draws obelisks, sanctum floor, and mist', () => {
  const calls = [];
  const mockCtx = {
    fillStyle: '',
    createLinearGradient: () => ({ addColorStop: () => {} }),
    fillRect: (...args) => calls.push(['fillRect', ...args]),
  };

  renderImperialSanctum(mockCtx, { width: 1280, height: 720, timeSeconds: 2.0 });
  assert.ok(calls.filter((c) => c[0] === 'fillRect').length >= 9);
});
