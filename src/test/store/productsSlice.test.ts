import { describe, expect, it } from 'vitest';
import productsData from '../../data/products.json';
import { productsSlice } from '../../store/productsSlice';

describe('productsSlice', () => {
  it('initial state contains all products from products.json', () => {
    expect(productsSlice.reducer(undefined, { type: 'unknown' }).items).toEqual(productsData);
  });
});
