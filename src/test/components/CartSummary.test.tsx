import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { addItem, clearCart } from '../../store/cartSlice';
import { CartSummary } from '../../components/CartSummary';

const [first] = store.getState().products.items;
const renderSummary = () =>
  render(
    <Provider store={store}>
      <CartSummary />
    </Provider>,
  );

describe('CartSummary', () => {
  beforeEach(() => {
    store.dispatch(clearCart());
  });

  it('shows an empty message when the basket is empty', () => {
    renderSummary();
    expect(screen.getByText('Your basket is empty.')).toBeInTheDocument();
  });

  it('lists items with quantity and total', () => {
    store.dispatch(addItem(first.id));
    store.dispatch(addItem(first.id));
    renderSummary();
    expect(within(screen.getByRole('listitem')).getByText('2')).toBeInTheDocument();
    expect(screen.getByText(`Total: ${(first.price * 2).toFixed(2)} GBP`)).toBeInTheDocument();
  });

  it('increases quantity with the + button', async () => {
    store.dispatch(addItem(first.id));
    renderSummary();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(within(screen.getByRole('listitem')).getByText('2')).toBeInTheDocument();
  });

  it('removes the row when quantity drops to zero', async () => {
    store.dispatch(addItem(first.id));
    renderSummary();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Decrease quantity' }));
    expect(screen.getByText('Your basket is empty.')).toBeInTheDocument();
  });

  it('removes the item with the remove button', async () => {
    store.dispatch(addItem(first.id));
    renderSummary();
    await userEvent.setup().click(screen.getByRole('button', { name: `Remove ${first.title}` }));
    expect(screen.getByText('Your basket is empty.')).toBeInTheDocument();
  });
});
