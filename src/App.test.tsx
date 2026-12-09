import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import type { FormEvent } from 'react';
import { App } from './App';
import { fetchWeather } from './api/api';
import { useLocations } from './hooks/useLocationStates';
import { toCelsius } from './utils/temperature';
import type { Units, WeatherResponse } from './types/weather';

type Loc = { id: number; name: string; units: Units };

// ---------- module mocks ----------

vi.mock('./api/api', () => ({
  fetchWeather: vi.fn(),
}));

vi.mock('./hooks/useLocationStates', () => ({
  useLocations: vi.fn(),
}));

vi.mock('./components/searchBar/SearchBar', () => ({
  SearchBar: ({
    onSearch,
    unit,
    onUnit,
  }: {
    onSearch: (name: string) => void;
    unit: Units;
    onUnit: (u: Units) => void;
  }) => (
    <form
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSearch(String(new FormData(e.currentTarget).get('city') ?? ''));
      }}
    >
      <input aria-label="city" name="city" />
      <button type="submit">search</button>
      <span data-testid="current-unit">{unit}</span>
      <button type="button" onClick={() => onUnit('imperial')}>
        use imperial
      </button>
    </form>
  ),
}));

vi.mock('./components/savedLocations/SavedLocations', () => ({
  SavedLocations: ({
    locations,
    onSelect,
    onRefetch,
    onRemove,
  }: {
    locations: Loc[];
    onSelect: (l: Loc) => void;
    onRefetch: (l: Loc) => void;
    onRemove: (l: Loc) => void;
  }) => (
    <ul>
      {locations.map((loc) => (
        <li key={loc.id}>
          <button onClick={() => onSelect(loc)}>select {loc.name}</button>
          <button onClick={() => onRefetch(loc)}>refetch {loc.name}</button>
          <button onClick={() => onRemove(loc)}>remove {loc.name}</button>
        </li>
      ))}
    </ul>
  ),
}));

vi.mock('./components/weatherCard/WeatherCard', () => ({
  WeatherCard: ({ weather, unit }: { weather: WeatherResponse; unit: Units }) => (
    <div data-testid="weather-card">
      {weather.city} ({unit})
    </div>
  ),
}));

// ---------- helpers ----------

const makeWeather = (city: string, id = 1) =>
  ({
    id,
    city,
    latitude: 52.4,
    longitude: 16.9,
    current: { temperature_2m: 5, weather_code: 3 },
  }) as unknown as WeatherResponse;

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function search(city: string) {
  fireEvent.change(screen.getByLabelText('city'), { target: { value: city } });
  fireEvent.click(screen.getByRole('button', { name: 'search' }));
}

const fetchMock = vi.mocked(fetchWeather);
const useLocationsMock = vi.mocked(useLocations);

let add: ReturnType<typeof vi.fn>;
let remove: ReturnType<typeof vi.fn>;
let refetch: ReturnType<typeof vi.fn>;

function mockLocations(locations: Loc[] = []) {
  useLocationsMock.mockReturnValue({
    locations,
    add,
    remove,
    refetch,
  } as unknown as ReturnType<typeof useLocations>);
}

// ---------- tests ----------

describe('App', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    add = vi.fn();
    remove = vi.fn();
    refetch = vi.fn();
    mockLocations();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the initial state without loader, card or error', () => {
    render(<App />);

    expect(screen.getByLabelText('city')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /test error/i })).toBeInTheDocument();
    expect(screen.queryByText(/loading weather/i)).not.toBeInTheDocument();
    expect(screen.queryByTestId('weather-card')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not fetch when the search query is empty or whitespace', () => {
    render(<App />);

    search('   ');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByText(/loading weather/i)).not.toBeInTheDocument();
  });

  it('trims the city, shows the loader, then shows the weather card', async () => {
    const request = deferred<WeatherResponse>();
    fetchMock.mockReturnValueOnce(request.promise);
    render(<App />);

    search('  Poznan  ');

    expect(fetchMock).toHaveBeenCalledWith('Poznan', 'metric', expect.any(AbortSignal));
    expect(screen.getByText(/loading weather/i)).toBeInTheDocument();

    await act(async () => {
      request.resolve(makeWeather('Poznan'));
    });

    expect(screen.queryByText(/loading weather/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('weather-card')).toHaveTextContent('Poznan (metric)');
  });

  it('uses the selected unit for the request and the card', async () => {
    fetchMock.mockResolvedValueOnce(makeWeather('Poznan'));
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'use imperial' }));
    search('Poznan');

    expect(fetchMock).toHaveBeenCalledWith('Poznan', 'imperial', expect.any(AbortSignal));
    expect(await screen.findByTestId('weather-card')).toHaveTextContent('Poznan (imperial)');
  });

  it('shows the error message when the request fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('City not found'));
    render(<App />);

    search('Nowhere');

    const error = await screen.findByText('City not found');
    expect(error).toHaveClass('error');
    expect(screen.queryByText(/loading weather/i)).not.toBeInTheDocument();
  });

  it('shows a fallback message when a non-Error value is thrown', async () => {
    fetchMock.mockRejectedValueOnce('oops');
    render(<App />);

    search('Nowhere');

    expect(await screen.findByText('Something went wrong')).toBeInTheDocument();
  });

  it('clears the previous error when a new search starts', async () => {
    fetchMock
      .mockRejectedValueOnce(new Error('City not found'))
      .mockResolvedValueOnce(makeWeather('Poznan'));
    render(<App />);

    search('Nowhere');
    await screen.findByText('City not found');

    search('Poznan');

    expect(screen.queryByText('City not found')).not.toBeInTheDocument();
    expect(await screen.findByTestId('weather-card')).toBeInTheDocument();
  });

  it('ignores a stale response and aborts the previous request', async () => {
    const first = deferred<WeatherResponse>();
    const second = deferred<WeatherResponse>();
    fetchMock.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    render(<App />);

    search('Berlin');
    const firstSignal = fetchMock.mock.calls[0][2] as AbortSignal;
    search('Poznan');

    expect(firstSignal.aborted).toBe(true);

    await act(async () => {
      second.resolve(makeWeather('Poznan', 2));
    });
    await act(async () => {
      first.resolve(makeWeather('Berlin', 1));
    });

    expect(screen.getByTestId('weather-card')).toHaveTextContent('Poznan');
    expect(screen.getByTestId('weather-card')).not.toHaveTextContent('Berlin');
  });

  it('saves the current weather as a location', async () => {
    fetchMock.mockResolvedValueOnce(makeWeather('Poznan', 7));
    render(<App />);

    search('Poznan');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to list' }));

    expect(add).toHaveBeenCalledWith({
      id: 7,
      name: 'Poznan',
      latitude: 52.4,
      longitude: 16.9,
      units: 'metric',
      weather: {
        tempC: toCelsius(5, 'metric'),
        code: 3,
        fetchedAt: expect.any(Number),
      },
      status: 'success',
    });
  });

  it('shows a disabled "Saved" button when the city is already saved', async () => {
    mockLocations([{ id: 7, name: 'Poznan', units: 'metric' }]);
    fetchMock.mockResolvedValueOnce(makeWeather('Poznan', 7));
    render(<App />);

    search('Poznan');

    const button = await screen.findByRole('button', { name: 'Saved' });
    expect(button).toBeDisabled();
  });

  it('fetches a saved location with its own units when selected', async () => {
    mockLocations([{ id: 7, name: 'London', units: 'imperial' }]);
    fetchMock.mockResolvedValueOnce(makeWeather('London', 7));
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'select London' }));

    expect(fetchMock).toHaveBeenCalledWith('London', 'imperial', expect.any(AbortSignal));
    expect(screen.getByTestId('current-unit')).toHaveTextContent('imperial');
    expect(await screen.findByTestId('weather-card')).toHaveTextContent('London (imperial)');
  });

  it('passes refetch and remove actions to the hook', () => {
    const loc: Loc = { id: 7, name: 'London', units: 'metric' };
    mockLocations([loc]);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'refetch London' }));
    fireEvent.click(screen.getByRole('button', { name: 'remove London' }));

    expect(refetch).toHaveBeenCalledWith(loc);
    expect(remove).toHaveBeenCalledWith(7);
  });

  it('shows the error boundary fallback when ErrorTestButton is clicked', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /test error/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Test Error Boundary');
    expect(screen.queryByLabelText('city')).not.toBeInTheDocument();
  });
});
