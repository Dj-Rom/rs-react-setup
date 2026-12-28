import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../../store';
import { setCategory } from '../../store/filtersSlice';
import { SelectCategory } from '../../components/SelectCategory';

const categories = [...new Set(store.getState().products.items.map((p) => p.category))];
const renderSelect = () =>
  render(
    <Provider store={store}>
      <SelectCategory />
    </Provider>,
  );

describe('SelectCategory', () => {
  afterEach(() => {
    store.dispatch(setCategory(null));
  });

  it('lists "All categories" followed by unique product categories', () => {
    renderSelect();
    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['All categories', ...categories]);
  });

  it('stores the chosen category and resets to null', async () => {
    renderSelect();
    const user = userEvent.setup();
    const select = screen.getByRole('combobox', { name: 'Category' });
    await user.selectOptions(select, categories[0]);
    expect(store.getState().filters.category).toBe(categories[0]);
    await user.selectOptions(select, '');
    expect(store.getState().filters.category).toBeNull();
  });
});
