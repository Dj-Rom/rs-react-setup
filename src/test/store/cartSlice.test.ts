import { describe, expect, it } from 'vitest';
import type { CartState } from '../../types/interfaces';
import { addItem, cartSlice, changeQuantity, clearCart, removeItem } from '../../store/cartSlice';

const reduce = cartSlice.reducer;
const empty: CartState = { items: [] };
const withItems: CartState = {
  items: [
    { id: 'a', quantity: 2 },
    { id: 'b', quantity: 1 },
  ],
};

describe('cartSlice', () => {
  it('returns an empty cart as initial state', () => {
    expect(reduce(undefined, { type: 'unknown' })).toEqual(empty);
  });

  it('adds a new item with quantity 1', () => {
    expect(reduce(empty, addItem('a')).items).toEqual([{ id: 'a', quantity: 1 }]);
  });

  it('increments quantity when the item already exists', () => {
    expect(reduce(withItems, addItem('a')).items).toEqual([
      { id: 'a', quantity: 3 },
      { id: 'b', quantity: 1 },
    ]);
  });

  it('removes only the item with the given id', () => {
    expect(reduce(withItems, removeItem('a')).items).toEqual([{ id: 'b', quantity: 1 }]);
  });

  it('sets the exact quantity for an existing item', () => {
    expect(reduce(withItems, changeQuantity({ id: 'b', quantity: 5 })).items).toEqual([
      { id: 'a', quantity: 2 },
      { id: 'b', quantity: 5 },
    ]);
  });

  it('removes the item when quantity is zero or negative', () => {
    expect(reduce(withItems, changeQuantity({ id: 'a', quantity: 0 })).items).toEqual([
      { id: 'b', quantity: 1 },
    ]);
    expect(reduce(withItems, changeQuantity({ id: 'b', quantity: -1 })).items).toEqual([
      { id: 'a', quantity: 2 },
    ]);
  });

  it('ignores quantity change for an unknown id', () => {
    expect(reduce(withItems, changeQuantity({ id: 'x', quantity: 4 }))).toEqual(withItems);
  });

  it('clears all items', () => {
    expect(reduce(withItems, clearCart())).toEqual(empty);
  });
});
