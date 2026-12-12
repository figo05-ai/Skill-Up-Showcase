import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedState, STORAGE_KEY } from '@/data/seed';
import { clearDemoStorage, loadDemoState, saveDemoState, storageSize } from './demoStorage';

describe('demo localStorage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('falls back to the deterministic seed when storage is empty', () => {
    const state = loadDemoState();
    expect(state.employees).toHaveLength(40);
    expect(state.organizations).toHaveLength(2);
  });

  it('round-trips a modified demo state', () => {
    const state = createSeedState();
    state.preferences.language = 'en';
    state.preferences.role = 'viewer';
    state.employees[0]!.name.en = 'Synthetic Tester';
    expect(saveDemoState(state)).toBe(true);

    const loaded = loadDemoState();
    expect(loaded.preferences.language).toBe('en');
    expect(loaded.preferences.role).toBe('viewer');
    expect(loaded.employees[0]!.name.en).toBe('Synthetic Tester');
    expect(storageSize(loaded)).toBeGreaterThan(0);
  });

  it('recovers from corrupted storage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken json');
    const state = loadDemoState();
    expect(state.employees).toHaveLength(40);
  });

  it('restores defaults after clearing storage', () => {
    const state = createSeedState();
    state.preferences.language = 'en';
    saveDemoState(state);
    clearDemoStorage();
    const loaded = loadDemoState();
    expect(loaded.preferences.language).toBe('ar');
    expect(loaded.employees).toHaveLength(40);
  });
});
