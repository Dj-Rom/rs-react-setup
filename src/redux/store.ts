import { configureStore } from '@reduxjs/toolkit';

// Slices (products, cart) are added here in the next step, once the store shape is decided.
export const store = configureStore({
  reducer: {},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
