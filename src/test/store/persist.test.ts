import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RootState } from '../../store/index';
import { loadState, saveState } from '../../store/persist';

const KEY = 'mini-shop-state';
const TTL = 12 * 60 * 60 * 1000;
const now = new Date('2026-01-01T12:00:00Z');
const state = {
  cart: { items: [{ id: '1', quantity: 2 }] },
  favorites: { ids: ['1'] },
  filters: { category: null, favoritesOnly: false },
  products: { items: [] },
} as unknown as RootState;
const saved = { cart: state.cart, favorites: state.favorites };

describe('persist', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });
  afterEach(() => {
    localStorage.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  it('returns undefined when nothing is stored', () => {
    expect(loadState()).toBeUndefined();
  });
  it('saves only cart and favorites with a timestamp', () => {
    saveState(state);
    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({
      savedAt: now.getTime(),
      state: saved,
    });
  });
  it('loads a fresh saved state', () => {
    saveState(state);
    expect(loadState()).toEqual(saved);
  });
  it('removes and ignores state older than the TTL', () => {
    saveState(state);
    vi.setSystemTime(now.getTime() + TTL + 1);
    expect(loadState()).toBeUndefined();
    expect(localStorage.getItem(KEY)).toBeNull();
  });
  it('returns undefined for corrupted JSON', () => {
    localStorage.setItem(KEY, '{broken');
    expect(loadState()).toBeUndefined();
  });
  it('does not throw when localStorage rejects a write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => saveState(state)).not.toThrow();
  });
});
