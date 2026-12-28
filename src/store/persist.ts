import type { RootState } from './index';

const STORAGE_KEY = 'mini-shop-state';
const TTL_MS = 12 * 60 * 60 * 1000;

interface StoredData {
  savedAt: number;
  state: Pick<RootState, 'cart' | 'favorites'>;
}

export function loadState(): Partial<RootState> | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;

    const data = JSON.parse(raw) as StoredData;

    if (Date.now() - data.savedAt > TTL_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return undefined;
    }

    return data.state;
  } catch {
    return undefined;
  }
}

export function saveState(state: RootState) {
  try {
    const data: StoredData = {
      savedAt: Date.now(),
      state: {
        cart: state.cart,
        favorites: state.favorites,
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}
