import { describe, expect, it } from 'vitest';
import type { RootState } from '../../store/index';
import {
  selectCartCount,
  selectCartDetailed,
  selectCartTotal,
  selectCategoryCounts,
  selectFilteredProducts,
  selectIsFavorite,
} from '../../store/selectors';

const products = [
  { id: '1', title: 'A', category: 'books', price: 10 },
  { id: '2', title: 'B', category: 'books', price: 5 },
  { id: '3', title: 'C', category: 'toys', price: 7 },
];

const makeState = (o: Record<string, unknown> = {}) =>
  ({
    products: { items: products },
    cart: { items: [] },
    filters: { category: null, favoritesOnly: false },
    favorites: { ids: [] },
    ...o,
  }) as unknown as RootState;

describe('selectors', () => {
  it('sums cart quantities', () => {
    const state = makeState({
      cart: {
        items: [
          { id: '1', quantity: 2 },
          { id: '3', quantity: 3 },
        ],
      },
    });
    expect(selectCartCount(state)).toBe(5);
  });
  it('skips cart items whose product does not exist', () => {
    const state = makeState({
      cart: {
        items: [
          { id: '1', quantity: 1 },
          { id: 'x', quantity: 4 },
        ],
      },
    });
    expect(selectCartDetailed(state)).toEqual([{ product: products[0], quantity: 1 }]);
  });
  it('computes cart total as price times quantity', () => {
    const state = makeState({
      cart: {
        items: [
          { id: '1', quantity: 2 },
          { id: '3', quantity: 1 },
        ],
      },
    });
    expect(selectCartTotal(state)).toBe(27);
  });
  it('counts products per category', () => {
    expect(selectCategoryCounts(makeState())).toEqual({ books: 2, toys: 1 });
  });
  it('filters by category', () => {
    const state = makeState({ filters: { category: 'books', favoritesOnly: false } });
    expect(selectFilteredProducts(state)).toEqual([products[0], products[1]]);
  });
  it('filters by favorites only', () => {
    const state = makeState({
      filters: { category: null, favoritesOnly: true },
      favorites: { ids: ['3'] },
    });
    expect(selectFilteredProducts(state)).toEqual([products[2]]);
  });
  it('combines category and favorites filters', () => {
    const state = makeState({
      filters: { category: 'books', favoritesOnly: true },
      favorites: { ids: ['1', '3'] },
    });
    expect(selectFilteredProducts(state)).toEqual([products[0]]);
  });
  it('checks whether an id is a favorite', () => {
    const state = makeState({ favorites: { ids: ['2'] } });
    expect(selectIsFavorite('2')(state)).toBe(true);
    expect(selectIsFavorite('1')(state)).toBe(false);
  });
});
