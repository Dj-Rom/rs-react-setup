import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from '../components/searchBar/SearchBar';

function setup(unit: 'metric' | 'imperial' = 'metric') {
  const onSearch = vi.fn();
  const onUnit = vi.fn();
  render(<SearchBar onSearch={onSearch} onUnit={onUnit} unit={unit} />);
  const input = screen.getByPlaceholderText('Search for a city...') as HTMLInputElement;
  return { onSearch, onUnit, input };
}

describe('SearchBar: rendering', () => {
  it('renders heading, input, search button and unit select', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Weather Forecast' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search for a city...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('reflects the unit prop in the select', () => {
    setup('imperial');

    expect(screen.getByRole('combobox')).toHaveValue('imperial');
  });
});

describe('SearchBar: searching', () => {
  it('calls onSearch with the trimmed city on button click', async () => {
    const user = userEvent.setup();
    const { onSearch, input } = setup();

    await user.type(input, '  Poznan  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('Poznan');
  });

  it('calls onSearch on Enter', async () => {
    const user = userEvent.setup();
    const { onSearch, input } = setup();

    await user.type(input, 'Minsk{Enter}');

    expect(onSearch).toHaveBeenCalledWith('Minsk');
  });

  it('does not search on other keys', async () => {
    const user = userEvent.setup();
    const { onSearch, input } = setup();

    await user.type(input, 'Minsk');

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('ignores empty and whitespace-only input', async () => {
    const user = userEvent.setup();
    const { onSearch, input } = setup();

    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.type(input, '   {Enter}');

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('keeps the typed text after searching', async () => {
    const user = userEvent.setup();
    const { input } = setup();

    await user.type(input, 'Berlin{Enter}');

    expect(input).toHaveValue('Berlin');
  });
});

describe('SearchBar: clear button', () => {
  it('is hidden while the input is empty', () => {
    setup();

    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('appears when there is text and clears it on click', async () => {
    const user = userEvent.setup();
    const { input } = setup();

    await user.type(input, 'Oslo');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(input).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('does not trigger a search', async () => {
    const user = userEvent.setup();
    const { onSearch, input } = setup();

    await user.type(input, 'Oslo');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });
});

describe('SearchBar: units', () => {
  it('calls onUnit with the selected unit', () => {
    const { onUnit } = setup('metric');

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'imperial' } });

    expect(onUnit).toHaveBeenCalledWith('imperial');
  });
});
