/**
 * Returns the topmost object whose bounding box contains the logical point.
 */
export function findObjectAtPoint(point, objects = []) {
  for (let i = objects.length - 1; i >= 0; i--) {
    const obj = objects[i];
    if (
      point.x >= obj.x &&
      point.x <= obj.x + obj.width &&
      point.y >= obj.y &&
      point.y <= obj.y + obj.height
    ) {
      return obj;
    }
  }
  return null;
}

/**
 * Manages keyboard movement/action bindings and mouse click interactions
 * with explicit cleanup to prevent duplicate listeners.
 */
export function createInputController({
  targetWindow = globalThis.window,
  canvas,
  clientToLogical = (x, y) => ({ x, y }),
  onInteract = () => {},
  onClickPoint = () => {},
  onPauseToggle = () => {},
  onRestart = () => {},
} = {}) {
  const pressed = new Set();

  const handleKeyDown = (e) => {
    if (e.repeat) {
      return;
    }
    pressed.add(e.code);

    if (e.code === 'KeyE' || e.code === 'Enter') {
      onInteract();
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      onPauseToggle();
    } else if (e.code === 'KeyR') {
      onRestart();
    }
  };

  const handleKeyUp = (e) => {
    pressed.delete(e.code);
  };

  const handleClick = (e) => {
    const point = clientToLogical(e.clientX, e.clientY);
    onClickPoint(point);
  };

  targetWindow?.addEventListener('keydown', handleKeyDown);
  targetWindow?.addEventListener('keyup', handleKeyUp);
  canvas?.addEventListener('click', handleClick);

  const getMovementInput = () => ({
    left: pressed.has('ArrowLeft') || pressed.has('KeyA'),
    right: pressed.has('ArrowRight') || pressed.has('KeyD'),
    jump:
      pressed.has('ArrowUp') || pressed.has('KeyW') || pressed.has('Space'),
  });

  const destroy = () => {
    targetWindow?.removeEventListener('keydown', handleKeyDown);
    targetWindow?.removeEventListener('keyup', handleKeyUp);
    canvas?.removeEventListener('click', handleClick);
    pressed.clear();
  };

  return {
    getMovementInput,
    destroy,
  };
}
