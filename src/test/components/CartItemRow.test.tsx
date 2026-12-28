import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { addItem, clearCart } from '../../store/cartSlice';
import { CartItemRow } from '../../components/CartItemRow';

const [first] = store.getState().products.items;
const renderRow = (quantity: number) =>
  render(
    <Provider store={store}>
      <ul>
        <CartItemRow product={first} quantity={quantity} />
      </ul>
    </Provider>,
  );

describe('CartItemRow', () => {
  afterEach(() => {
    store.dispatch(clearCart());
  });

  it('shows unit price and line total for the quantity', () => {
    renderRow(3);
    expect(
      screen.getByText(`${first.author} · ${first.price.toFixed(2)} ${first.currency} each`),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`${(first.price * 3).toFixed(2)} ${first.currency}`),
    ).toBeInTheDocument();
  });

  it('increases quantity in the store with the + button', async () => {
    store.dispatch(addItem(first.id));
    store.dispatch(addItem(first.id));
    renderRow(2);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(store.getState().cart.items).toEqual([{ id: first.id, quantity: 3 }]);
  });

  it('decreases quantity in the store with the − button', async () => {
    store.dispatch(addItem(first.id));
    store.dispatch(addItem(first.id));
    renderRow(2);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Decrease quantity' }));
    expect(store.getState().cart.items).toEqual([{ id: first.id, quantity: 1 }]);
  });

  it('removes the item with the remove button', async () => {
    store.dispatch(addItem(first.id));
    renderRow(1);
    await userEvent.setup().click(screen.getByRole('button', { name: `Remove ${first.title}` }));
    expect(store.getState().cart.items).toEqual([]);
  });
});
