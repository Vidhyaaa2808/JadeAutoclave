import { GAME_CONFIG } from './config.js';

/**
 * Bootstraps the application container.
 */
export function initApp() {
  document.title = GAME_CONFIG.title;
}

if (typeof document !== 'undefined') {
  initApp();
}
