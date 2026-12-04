import { GAME_CONFIG } from './config.js';
import { createCanvasController } from './engine/canvas.js';

/**
 * Bootstraps the application and initializes the HTML5 Canvas foundation.
 */
export function initApp() {
  document.title = GAME_CONFIG.title;
  const container = document.getElementById('app');
  if (!container) {
    return null;
  }

  const canvasController = createCanvasController(container, GAME_CONFIG);
  const { ctx, logicalWidth, logicalHeight } = canvasController;

  ctx.fillStyle = '#101c1f';
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  return canvasController;
}

if (typeof document !== 'undefined') {
  initApp();
}
