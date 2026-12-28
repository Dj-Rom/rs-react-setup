import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { toggleFavorite } from '../../store/favoritesSlice';
import { FavoriteButton } from '../../components/FavoriteButton';

const [first] = store.getState().products.items;
const renderButton = () =>
  render(
    <Provider store={store}>
      <FavoriteButton id={first.id} />
    </Provider>,
  );

describe('FavoriteButton', () => {
  afterEach(() => {
    [...store.getState().favorites.ids].forEach((id) => store.dispatch(toggleFavorite(id)));
  });

  it('starts as not favorite', () => {
    renderButton();
    expect(screen.getByRole('button', { name: 'Add to favorites' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('toggles favorite on click', async () => {
    renderButton();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Add to favorites' }));
    expect(screen.getByRole('button', { name: 'Remove from favorites' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(store.getState().favorites.ids).toContain(first.id);
  });
});
