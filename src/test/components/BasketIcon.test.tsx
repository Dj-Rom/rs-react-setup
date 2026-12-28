import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { addItem, clearCart } from '../../store/cartSlice';
import { BasketIcon } from '../../components/BasketIcon';

const [first] = store.getState().products.items;
const renderIcon = () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: BasketIcon }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  return render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
};

describe('BasketIcon', () => {
  afterEach(() => {
    store.dispatch(clearCart());
  });

  it('links to the basket with zero items and no badge', async () => {
    renderIcon();
    const link = await screen.findByRole('link', { name: 'Basket, 0 items' });
    expect(link).toHaveAttribute('href', '/basket');
    expect(within(link).queryByText('0')).not.toBeInTheDocument();
  });

  it('shows the total quantity in the badge and aria-label', async () => {
    store.dispatch(addItem(first.id));
    store.dispatch(addItem(first.id));
    renderIcon();
    const link = await screen.findByRole('link', { name: 'Basket, 2 items' });
    expect(within(link).getByText('2')).toBeInTheDocument();
  });
});
