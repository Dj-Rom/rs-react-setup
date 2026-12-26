import { createSelector } from '@reduxjs/toolkit';
import type { IProduct } from '../types/interfaces';
import type { RootState } from './index';

const selectProducts = (state: RootState) => state.products.items;
export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCategory = (state: RootState) => state.filters.category;
export const selectFavoritesOnly = (state: RootState) => state.filters.favoritesOnly;
export const selectFavoriteIds = (state: RootState) => state.favorites.ids;

export const selectIsFavorite = (id: string) => (state: RootState) =>
  state.favorites.ids.includes(id);

export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartDetailed = createSelector(
  [selectProducts, selectCartItems],
  (products, items) =>
    items.flatMap((item) => {
      const product = products.find((p) => p.id === item.id);
      return product ? [{ product, quantity: item.quantity }] : [];
    }),
);

export const selectCartTotal = createSelector([selectCartDetailed], (items) =>
  items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0),
);

export const selectCategoryCounts = createSelector([selectProducts], (products) =>
  products.reduce<Record<string, number>>((counts, p) => {
    counts[p.category] = (counts[p.category] ?? 0) + 1;
    return counts;
  }, {}),
);

export const selectFilteredProducts = createSelector(
  [selectProducts, selectCategory, selectFavoritesOnly, selectFavoriteIds],
  (products, category, favoritesOnly, ids) =>
    products.filter((product: IProduct) => {
      if (category && product.category !== category) return false;
      if (favoritesOnly && !ids.includes(product.id)) return false;
      return true;
    }),
);
