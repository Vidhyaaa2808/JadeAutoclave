import { GAME_CONFIG } from './config.js';
import { createCanvasController } from './engine/canvas.js';
import { createGameLoop } from './engine/loop.js';
import { SCENES, createGameStateStore } from './engine/state.js';

/**
 * Bootstraps the application, state store, canvas, and main game loop.
 */
export function initApp() {
  document.title = GAME_CONFIG.title;
  const container = document.getElementById('app');
  if (!container) {
    return null;
  }

  const canvasController = createCanvasController(container, GAME_CONFIG);
  const stateStore = createGameStateStore(1);

  const loop = createGameLoop({
    maxDeltaSeconds: GAME_CONFIG.maxDeltaSeconds,
    onUpdate: (dt) => {
      const state = stateStore.getState();
      if (state.scene === SCENES.PLAYING) {
        state.elapsedSeconds += dt;
      }
    },
    onRender: () => {
      const { ctx, logicalWidth, logicalHeight } = canvasController;
      ctx.fillStyle = '#101c1f';
      ctx.fillRect(0, 0, logicalWidth, logicalHeight);
    },
  });

  loop.start();

  return {
    canvasController,
    stateStore,
    loop,
  };
}

if (typeof document !== 'undefined') {
  initApp();
}
