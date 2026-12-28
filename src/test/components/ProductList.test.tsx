import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { setCategory } from '../../store/filtersSlice';
import { ProductList } from '../../components/ProductList';

const { items } = store.getState().products;
const renderList = () =>
  render(
    <Provider store={store}>
      <ProductList />
    </Provider>,
  );
const titles = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);

describe('ProductList', () => {
  afterEach(() => {
    store.dispatch(setCategory(null));
  });

  it('renders every product when no filter is set', () => {
    renderList();
    expect(titles()).toEqual(items.map((p) => p.title));
  });

  it('renders only products of the selected category', () => {
    const category = items[0].category;
    store.dispatch(setCategory(category));
    renderList();
    expect(titles()).toEqual(items.filter((p) => p.category === category).map((p) => p.title));
  });

  it('shows an empty message when nothing matches', () => {
    store.dispatch(setCategory('no-such-category'));
    renderList();
    expect(screen.getByText('No products yet.')).toBeInTheDocument();
  });
});
