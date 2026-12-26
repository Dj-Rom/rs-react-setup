import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { filtersSlice } from './filtersSlice';
import { cartSlice } from './cartSlice';
import { favoritesSlice } from './favoritesSlice';
import { loadState, saveState } from './persist';
import { productsSlice } from './productsSlice';

const rootReducer = combineReducers({
  filters: filtersSlice.reducer,
  cart: cartSlice.reducer,
  favorites: favoritesSlice.reducer,
  products: productsSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = ReturnType<typeof configureStore>['dispatch'];

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadState(),
});

store.subscribe(() => {
  saveState(store.getState());
});

saveState(store.getState());
