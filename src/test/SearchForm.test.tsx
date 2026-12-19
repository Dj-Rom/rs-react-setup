import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchForm from '../components/SearchForm';

function setup(initialValue?: string) {
  const onSearch = vi.fn();

  render(<SearchForm initialValue={initialValue} onSearch={onSearch} />);

  return {
    onSearch,
    user: userEvent.setup(),
    input: screen.getByRole('searchbox', { name: 'Search characters' }),
  };
}

describe('SearchForm', () => {
  it('starts empty without an initial value', () => {
    const { input } = setup();

    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('placeholder', 'Search characters...');
  });

  it('starts with the initial value', () => {
    const { input } = setup('rick');

    expect(input).toHaveValue('rick');
  });

  it('submits the trimmed query with the Search button', async () => {
    const { user, input, onSearch } = setup();

    await user.type(input, '  morty  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('morty');
  });

  it('submits with the Enter key', async () => {
    const { user, input, onSearch } = setup();

    await user.type(input, 'summer{Enter}');

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('summer');
  });

  it('hides Clear while the input is empty', () => {
    setup();

    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('clears the input and resets the search with Clear', async () => {
    const { user, input, onSearch } = setup('rick');

    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(input).toHaveValue('');
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('');
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });
});
