import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GAME_CONFIG } from '../src/config.js';

const rootDir = path.resolve(import.meta.dirname, '..');

test('project structure has required entry files', () => {
  const requiredFiles = [
    '.gitignore',
    'index.html',
    'src/config.js',
    'src/main.js',
    'src/styles/main.css',
  ];

  for (const relPath of requiredFiles) {
    const fullPath = path.join(rootDir, relPath);
    assert.ok(fs.existsSync(fullPath), `Expected ${relPath} to exist`);
  }
});

test('GAME_CONFIG defines valid logical dimensions and timing bounds', () => {
  assert.equal(GAME_CONFIG.title, 'OrrerySolenoid');
  assert.equal(typeof GAME_CONFIG.logicalWidth, 'number');
  assert.equal(typeof GAME_CONFIG.logicalHeight, 'number');
  assert.ok(GAME_CONFIG.logicalWidth > 0);
  assert.ok(GAME_CONFIG.logicalHeight > 0);
  assert.equal(GAME_CONFIG.targetFps, 60);
  assert.ok(GAME_CONFIG.maxDeltaSeconds > 0 && GAME_CONFIG.maxDeltaSeconds <= 0.1);
});
