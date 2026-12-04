import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudioController } from '../src/engine/audio.js';

test('createAudioController safely no-ops without AudioContext and supports mute', () => {
  const audio = createAudioController();
  assert.equal(audio.isMuted(), false);
  assert.equal(audio.playCue('valve'), false);

  audio.setMuted(true);
  assert.equal(audio.isMuted(), true);
  assert.equal(audio.playCue('unlock'), false);
});
