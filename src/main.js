import { GAME_CONFIG } from './config.js';
import { createCanvasController } from './engine/canvas.js';
import { createGameLoop } from './engine/loop.js';
import { SCENES, createGameStateStore } from './engine/state.js';
import { renderImperialTerrace } from './render/environment.js';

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
      const state = stateStore.getState();
      renderImperialTerrace(ctx, {
        width: logicalWidth,
        height: logicalHeight,
        timeSeconds: state.elapsedSeconds,
      });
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
