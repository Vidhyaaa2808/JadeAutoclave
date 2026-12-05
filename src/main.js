import { GAME_CONFIG } from './config.js';
import { createAudioController } from './engine/audio.js';
import { createCanvasController } from './engine/canvas.js';
import { createInputController, findObjectAtPoint } from './engine/input.js';
import { createGameLoop } from './engine/loop.js';
import { isWithinInteractRange } from './engine/physics.js';
import { createGameSession } from './engine/session.js';
import { SCENES, createGameStateStore } from './engine/state.js';
import { renderInteractiveObject, renderPlayer } from './entities/objects.js';
import { renderEpicycleArm } from './mechanics/epicycle.js';
import { renderCounterweights, renderSteamParticles } from './render/effects.js';
import {
  renderCelestialTrial,
  renderImperialSanctum,
  renderImperialTerrace,
  renderMechanicalGarden,
} from './render/environment.js';
import { renderHud } from './render/hud.js';
import { createLevelSelectOverlay } from './render/levelSelect.js';

/**
 * Bootstraps JadeAutoclave with canvas, state, session, input, audio, and loop.
 */
export function initApp() {
  document.title = GAME_CONFIG.title;
  const container = document.getElementById('app');
  if (!container) {
    return null;
  }

  const canvasController = createCanvasController(container, GAME_CONFIG);
  const stateStore = createGameStateStore(1);
  const session = createGameSession({ stateStore });
  const audio = createAudioController();
  let muted = false;
  const levelSelect = createLevelSelectOverlay(container, {
    onSelectLevel: (levelId) => {
      session.start(levelId);
    },
    onToggleSound: () => {
      muted = !muted;
      audio.setMuted(muted);
    },
    isMuted: () => muted,
  });

  const handleInteractResult = (res) => {
    if (res.ok) {
      audio.playCue('unlock');
    } else {
      audio.playCue('fail');
    }
  };

  const input = createInputController({
    canvas: canvasController.canvas,
    clientToLogical: canvasController.clientToLogical,
    onInteract: () => {
      const state = stateStore.getState();
      if (state.scene === SCENES.MENU) {
        session.start(state.levelId);
        return;
      }
      if (state.scene === SCENES.PLAYING) {
        handleInteractResult(session.interactNearest());
      }
    },
    onClickPoint: (point) => {
      const state = stateStore.getState();
      if (state.scene === SCENES.MENU) {
        session.start(state.levelId);
        return;
      }
      if (state.scene === SCENES.PLAYING) {
        const level = session.getLevel();
        const obj = findObjectAtPoint(point, [...level.valves, ...level.solenoids]);
        if (obj) {
          handleInteractResult(session.interactWithObject(obj));
        }
      }
    },
    onPauseToggle: () => {
      const state = stateStore.getState();
      if (state.scene === SCENES.PLAYING) {
        stateStore.pause();
      } else if (state.scene === SCENES.PAUSED) {
        stateStore.resume();
      }
    },
    onRestart: () => {
      const state = stateStore.getState();
      if (state.scene === SCENES.WON && state.levelId < 5) {
        session.advanceToNextLevel();
      } else {
        session.restart();
      }
    },
  });

  const loop = createGameLoop({
    maxDeltaSeconds: GAME_CONFIG.maxDeltaSeconds,
    onUpdate: (dt) => {
      session.step(dt, input.getMovementInput());
    },
    onRender: () => {
      const { ctx, logicalWidth, logicalHeight } = canvasController;
      const state = stateStore.getState();
      const level = session.getLevel();

      const envOptions = {
        width: logicalWidth,
        height: logicalHeight,
        timeSeconds: state.elapsedSeconds,
        fogDensity: level.fogDensity,
      };
      if (level.environment === 'mechanical_garden') {
        renderMechanicalGarden(ctx, envOptions);
      } else if (level.environment === 'celestial_trial') {
        renderCelestialTrial(ctx, envOptions);
      } else if (level.environment === 'imperial_sanctum') {
        renderImperialSanctum(ctx, envOptions);
      } else {
        renderImperialTerrace(ctx, envOptions);
      }

      for (const plat of level.platforms) {
        renderInteractiveObject(ctx, plat);
      }
      for (const arm of level.epicycleArms) {
        renderEpicycleArm(ctx, arm, state.elapsedSeconds);
      }
      renderCounterweights(ctx, level.counterweights);
      for (const obj of [...level.valves, ...level.solenoids]) {
        const highlighted = isWithinInteractRange(state.player, obj);
        renderInteractiveObject(ctx, obj, { highlighted });
      }
      renderSteamParticles(ctx, level.valves, state.elapsedSeconds);
      renderPlayer(ctx, state.player);
      renderHud(ctx, {
        width: logicalWidth,
        height: logicalHeight,
        state,
        level,
      });
      levelSelect.render(
        state,
        session.getUnlockedLevel(),
        session.getCompletedLevels(),
      );
    },
  });

  loop.start();

  return {
    canvasController,
    stateStore,
    session,
    input,
    audio,
    loop,
  };
}

if (typeof document !== 'undefined') {
  initApp();
}
