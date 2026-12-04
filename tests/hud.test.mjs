import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, createInitialGameState } from '../src/engine/state.js';
import { createLevel1 } from '../src/levels/level1.js';
import { renderHud } from '../src/render/hud.js';

test('renderHud draws pressure gauge, objectives, and terminal overlays', () => {
  const texts = [];
  const mockCtx = {
    fillStyle: '',
    font: '',
    textAlign: 'left',
    save: () => {},
    restore: () => {},
    fillRect: () => {},
    fillText: (str) => texts.push(str),
  };

  const state = createInitialGameState(1);
  const level = createLevel1();

  state.scene = SCENES.PLAYING;
  state.puzzle.pressure = 50;
  renderHud(mockCtx, { width: 1280, height: 720, state, level });
  assert.ok(texts.some((t) => t.includes('Pins Unlocked: 0 / 2')));
  assert.ok(texts.some((t) => t.includes('Sim Pressure: 50')));

  texts.length = 0;
  state.scene = SCENES.LOST;
  state.failureReason = 'Autoclave overpressure';
  renderHud(mockCtx, { width: 1280, height: 720, state, level });
  assert.ok(texts.includes('SYSTEM FAILURE'));
  assert.ok(texts.includes('Autoclave overpressure'));
});
