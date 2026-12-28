import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { clearCart } from '../../store/cartSlice';
import { Cart } from '../../components/Cart';

const [first] = store.getState().products.items;
const renderCart = () =>
  render(
    <Provider store={store}>
      <Cart product={first} />
    </Provider>,
  );

describe('Cart', () => {
  afterEach(() => {
    store.dispatch(clearCart());
  });

  it('shows the product title without an in-basket note by default', () => {
    renderCart();
    expect(screen.getByRole('heading', { name: first.title })).toBeInTheDocument();
    expect(screen.queryByText(/In basket/iu)).not.toBeInTheDocument();
  });

  it('adds the product to the basket on Buy now', async () => {
    renderCart();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Buy now' }));
    expect(screen.getByText('In basket: 1')).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual([{ id: first.id, quantity: 1 }]);
  });
});
