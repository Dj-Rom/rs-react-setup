import { describe, expect, it } from 'vitest';
import type { FiltersState } from '../../types/interfaces';
import { filtersSlice, setCategory, toggleFavoritesOnly } from '../../store/filtersSlice';

const reduce = filtersSlice.reducer;
const initial: FiltersState = { category: null, favoritesOnly: false };

describe('filtersSlice', () => {
  it('starts with no category and favoritesOnly off', () => {
    expect(reduce(undefined, { type: 'unknown' })).toEqual(initial);
  });

  it('sets a category', () => {
    expect(reduce(initial, setCategory('books')).category).toBe('books');
  });

  it('resets category to null', () => {
    expect(reduce({ ...initial, category: 'books' }, setCategory(null)).category).toBeNull();
  });

  it('toggles favoritesOnly on and off', () => {
    const on = reduce(initial, toggleFavoritesOnly());
    expect(on.favoritesOnly).toBe(true);
    expect(reduce(on, toggleFavoritesOnly()).favoritesOnly).toBe(false);
  });

  it('keeps category when toggling favoritesOnly', () => {
    expect(reduce({ ...initial, category: 'books' }, toggleFavoritesOnly()).category).toBe('books');
  });
});
