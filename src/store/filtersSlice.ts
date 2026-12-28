import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FiltersState } from '../types/interfaces';
import type { RootState } from '.';

const initialState: FiltersState = {
  category: null,
  favoritesOnly: false,
};

export const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setCategory(state, action: PayloadAction<string | null>) {
      state.category = action.payload;
    },
    toggleFavoritesOnly(state) {
      state.favoritesOnly = !state.favoritesOnly;
    },
  },
});

export const { setCategory, toggleFavoritesOnly } = filtersSlice.actions;
export const selectCategory = (state: RootState) => state.filters.category;
export const selectFavoritesOnly = (state: RootState) => state.filters.favoritesOnly;
