import { describe, expect, it } from 'vitest';
import type { FavoritesState } from '../../types/interfaces';
import { favoritesSlice, toggleFavorite } from '../../store/favoritesSlice';

const reduce = favoritesSlice.reducer;
const empty: FavoritesState = { ids: [] };
const withIds: FavoritesState = { ids: ['a', 'b', 'c'] };

describe('favoritesSlice', () => {
  it('starts with no favorites', () => {
    expect(reduce(undefined, { type: 'unknown' })).toEqual(empty);
  });

  it('adds an id that is not yet a favorite', () => {
    expect(reduce(empty, toggleFavorite('a')).ids).toEqual(['a']);
  });

  it('removes an id that is already a favorite', () => {
    expect(reduce(withIds, toggleFavorite('b')).ids).toEqual(['a', 'c']);
  });

  it('keeps the order of other ids when adding', () => {
    expect(reduce(withIds, toggleFavorite('d')).ids).toEqual(['a', 'b', 'c', 'd']);
  });

  it('returns to the original state after toggling twice', () => {
    const once = reduce(withIds, toggleFavorite('c'));
    expect(reduce(once, toggleFavorite('c'))).toEqual(withIds);
  });
});
