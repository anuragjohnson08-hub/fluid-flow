import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  getThemeMeta,
  loadThemeMode,
  parseThemeMode,
  saveThemeMode,
  toggleThemeMode,
} from '../src/utils/themeMode.ts';

test('parseThemeMode accepts black and falls back to nebula for unknown values', () => {
  assert.equal(parseThemeMode('black'), 'black');
  assert.equal(parseThemeMode('nebula'), 'nebula');
  assert.equal(parseThemeMode(''), DEFAULT_THEME_MODE);
  assert.equal(parseThemeMode(null), DEFAULT_THEME_MODE);
  assert.equal(parseThemeMode('dark'), DEFAULT_THEME_MODE);
});

test('toggleThemeMode switches cleanly between nebula and black', () => {
  assert.equal(toggleThemeMode('nebula'), 'black');
  assert.equal(toggleThemeMode('black'), 'nebula');
});

test('loadThemeMode and saveThemeMode round-trip safely and survive throwing storage', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  assert.equal(loadThemeMode(mockStorage), 'nebula');
  saveThemeMode('black', mockStorage);
  assert.equal(mem.get(THEME_STORAGE_KEY), 'black');
  assert.equal(loadThemeMode(mockStorage), 'black');

  saveThemeMode('nebula', mockStorage);
  assert.equal(loadThemeMode(mockStorage), 'nebula');

  const throwingStorage = {
    getItem: () => {
      throw new Error('blocked');
    },
    setItem: () => {
      throw new Error('quota');
    },
  };
  assert.equal(loadThemeMode(throwingStorage), 'nebula');
  assert.doesNotThrow(() => saveThemeMode('black', throwingStorage));
});

test('getThemeMeta returns synchronized surface tone and theme-color metadata', () => {
  const nebula = getThemeMeta('nebula');
  assert.equal(nebula.isBlack, false);
  assert.equal(nebula.liquidTone, 'crimson');
  assert.equal(nebula.themeColor, '#050309');

  const black = getThemeMeta('black');
  assert.equal(black.isBlack, true);
  assert.equal(black.liquidTone, 'mono');
  assert.equal(black.themeColor, '#000000');
});
