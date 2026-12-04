import test from 'node:test';
import assert from 'node:assert/strict';
import { findObjectAtPoint, createInputController } from '../src/engine/input.js';

test('findObjectAtPoint returns matching object or null', () => {
  const objs = [
    { id: 'v1', x: 100, y: 200, width: 40, height: 40 },
    { id: 's1', x: 300, y: 200, width: 50, height: 50 },
  ];

  assert.equal(findObjectAtPoint({ x: 120, y: 220 }, objs)?.id, 'v1');
  assert.equal(findObjectAtPoint({ x: 325, y: 225 }, objs)?.id, 's1');
  assert.equal(findObjectAtPoint({ x: 10, y: 10 }, objs), null);
});

test('createInputController tracks keyboard/mouse events and cleans up', () => {
  const winListeners = new Map();
  const canvasListeners = new Map();

  const mockWin = {
    addEventListener: (type, fn) => winListeners.set(type, fn),
    removeEventListener: (type) => winListeners.delete(type),
  };
  const mockCanvas = {
    addEventListener: (type, fn) => canvasListeners.set(type, fn),
    removeEventListener: (type) => canvasListeners.delete(type),
  };

  let interacts = 0;
  let clicked = null;

  const input = createInputController({
    targetWindow: mockWin,
    canvas: mockCanvas,
    clientToLogical: (x, y) => ({ x: x * 2, y: y * 2 }),
    onInteract: () => interacts++,
    onClickPoint: (pt) => {
      clicked = pt;
    },
  });

  winListeners.get('keydown')({ code: 'KeyD', repeat: false });
  winListeners.get('keydown')({ code: 'KeyE', repeat: false });
  assert.deepEqual(input.getMovementInput(), {
    left: false,
    right: true,
    jump: false,
  });
  assert.equal(interacts, 1);

  canvasListeners.get('click')({ clientX: 50, clientY: 75 });
  assert.deepEqual(clicked, { x: 100, y: 150 });

  input.destroy();
  assert.equal(winListeners.size, 0);
  assert.equal(canvasListeners.size, 0);
});
