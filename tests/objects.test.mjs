import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OBJECT_TYPES,
  createInteractiveObject,
  renderInteractiveObject,
  renderPlayer,
} from '../src/entities/objects.js';

test('createInteractiveObject validates type and sets defaults', () => {
  const valve = createInteractiveObject({
    id: 'valve-1',
    type: OBJECT_TYPES.VALVE,
    x: 200,
    y: 480,
    width: 36,
    height: 36,
    label: 'Steam Valve A',
  });

  assert.equal(valve.id, 'valve-1');
  assert.equal(valve.active, false);
  assert.throws(
    () => createInteractiveObject({ id: 'bad', type: 'unknown', x: 0, y: 0, width: 10, height: 10 }),
    /Invalid object definition/,
  );
});

test('renderInteractiveObject and renderPlayer draw without errors', () => {
  const rects = [];
  const strokes = [];
  const mockCtx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    save: () => {},
    restore: () => {},
    fillRect: (...args) => rects.push(args),
    strokeRect: (...args) => strokes.push(args),
  };

  const solenoid = createInteractiveObject({
    id: 'sol-1',
    type: OBJECT_TYPES.SOLENOID,
    x: 400,
    y: 500,
    width: 40,
    height: 40,
    active: true,
  });

  renderInteractiveObject(mockCtx, solenoid, { highlighted: true });
  renderPlayer(mockCtx, { x: 100, y: 500, width: 32, height: 48 });

  assert.equal(rects.length, 3);
  assert.equal(strokes.length, 1);
});
