import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { toggleFavoritesOnly } from '../../store/filtersSlice';
import { FilterFavorite } from '../../components/FilterFavorite';

const renderFilter = () =>
  render(
    <Provider store={store}>
      <FilterFavorite />
    </Provider>,
  );

describe('FilterFavorite', () => {
  afterEach(() => {
    if (store.getState().filters.favoritesOnly) {
      store.dispatch(toggleFavoritesOnly());
    }
  });

  it('shows "Show favorites" by default', () => {
    renderFilter();
    expect(screen.getByRole('button', { name: 'Show favorites' })).toBeInTheDocument();
  });

  it('switches to "Show all" and back on click', async () => {
    renderFilter();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Show favorites' }));
    expect(store.getState().filters.favoritesOnly).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Show all' }));
    expect(store.getState().filters.favoritesOnly).toBe(false);
  });
});
