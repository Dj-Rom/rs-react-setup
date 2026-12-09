import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchForecast } from '../api/api';
import type { SavedLocation } from '../types/weather';
import { useLocations } from '../hooks/useLocationStates';

vi.mock('../api/api', () => ({ fetchForecast: vi.fn() }));

const fetchMock = vi.mocked(fetchForecast);
const KEY = 'weather-locations';

const minsk: SavedLocation = {
  id: '1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  status: 'idle',
};
const poznan: SavedLocation = {
  id: '2',
  name: 'Poznan',
  latitude: 52.4,
  longitude: 16.93,
  units: 'imperial',
  status: 'idle',
};

const forecast = (temp: number, code: number) =>
  ({ current: { temperature_2m: temp, weather_code: code } }) as Awaited<
    ReturnType<typeof fetchForecast>
  >;

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const stored = () => JSON.parse(localStorage.getItem(KEY) ?? 'null');
const byId = (list: SavedLocation[], id: string) => list.find((l) => l.id === id);

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocations: storage', () => {
  it('starts empty', () => {
    const { result } = renderHook(() => useLocations());

    expect(result.current.locations).toEqual([]);
  });

  it('restores saved locations with status "idle"', () => {
    localStorage.setItem(KEY, JSON.stringify([{ ...minsk, status: undefined }]));

    const { result } = renderHook(() => useLocations());

    expect(result.current.locations).toEqual([minsk]);
  });

  it('drops invalid entries and non-array data', () => {
    localStorage.setItem(KEY, JSON.stringify([minsk, { id: 123, name: 'Bad' }, null, { id: 3 }]));
    const first = renderHook(() => useLocations());
    expect(first.result.current.locations.map((l) => l.id)).toEqual(['1']);

    first.unmount();
    localStorage.setItem(KEY, JSON.stringify({ not: 'an array' }));
    const second = renderHook(() => useLocations());
    expect(second.result.current.locations).toEqual([]);
  });

  it('does not persist status or error', async () => {
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add({ ...minsk, status: 'error', error: 'boom' }));

    await waitFor(() => expect(stored()).toHaveLength(1));
    expect(stored()[0]).not.toHaveProperty('status');
    expect(stored()[0]).not.toHaveProperty('error');
    expect(stored()[0]).toMatchObject({ id: '1', name: 'Minsk', units: 'metric' });
  });
});

describe('useLocations: add / remove', () => {
  it('adds a new location', () => {
    const { result } = renderHook(() => useLocations());

    act(() => result.current.add(minsk));

    expect(result.current.locations).toEqual([minsk]);
  });

  it('adding an existing id only updates units', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify([{ ...minsk, weather: { tempC: 5, code: 1, fetchedAt: 9 } }]),
    );
    const { result } = renderHook(() => useLocations());

    act(() =>
      result.current.add({ ...minsk, name: 'Other', units: 'imperial', weather: undefined }),
    );

    expect(result.current.locations).toHaveLength(1);
    expect(result.current.locations[0]).toMatchObject({
      name: 'Minsk',
      units: 'imperial',
      weather: { tempC: 5, code: 1, fetchedAt: 9 },
    });
  });

  it('removes a location by id', () => {
    const { result } = renderHook(() => useLocations());
    act(() => {
      result.current.add(minsk);
      result.current.add(poznan);
    });

    act(() => result.current.remove('1'));

    expect(result.current.locations.map((l) => l.id)).toEqual(['2']);
  });
});

describe('useLocations: refetch', () => {
  it('sets "loading" and requests metric forecast by coordinates', async () => {
    const d = deferred<ReturnType<typeof forecast>>();
    fetchMock.mockReturnValueOnce(d.promise);
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add(poznan));

    act(() => result.current.refetch(poznan));

    expect(byId(result.current.locations, '2')?.status).toBe('loading');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    // кэш всегда в °C, даже если у города units: imperial
    expect(fetchMock).toHaveBeenCalledWith(52.4, 16.93, 'metric', expect.any(AbortSignal));
  });

  it('stores weather and "success" on resolve', async () => {
    fetchMock.mockResolvedValueOnce(forecast(7.5, 61));
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add(minsk));
    const before = Date.now();

    act(() => result.current.refetch(minsk));

    await waitFor(() => expect(byId(result.current.locations, '1')?.status).toBe('success'));
    const weather = byId(result.current.locations, '1')?.weather;
    expect(weather).toMatchObject({ tempC: 7.5, code: 61 });
    expect(weather?.fetchedAt).toBeGreaterThanOrEqual(before);
  });

  it('sets "error" with the message and keeps the old weather', async () => {
    localStorage.setItem(
      KEY,
      JSON.stringify([{ ...minsk, weather: { tempC: 3, code: 2, fetchedAt: 50 } }]),
    );
    fetchMock.mockRejectedValueOnce(new Error('Failed to fetch weather data'));
    const { result } = renderHook(() => useLocations());

    act(() => result.current.refetch(minsk));

    await waitFor(() => expect(byId(result.current.locations, '1')?.status).toBe('error'));
    expect(byId(result.current.locations, '1')).toMatchObject({
      error: 'Failed to fetch weather data',
      weather: { tempC: 3, code: 2, fetchedAt: 50 },
    });
  });

  it('uses a generic message for non-Error rejections', async () => {
    fetchMock.mockRejectedValueOnce('nope');
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add(minsk));

    act(() => result.current.refetch(minsk));

    await waitFor(() =>
      expect(byId(result.current.locations, '1')?.error).toBe('Something went wrong'),
    );
  });

  it('clears the previous error when a new refetch starts', async () => {
    fetchMock.mockRejectedValueOnce(new Error('first'));
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add(minsk));
    act(() => result.current.refetch(minsk));
    await waitFor(() => expect(byId(result.current.locations, '1')?.status).toBe('error'));

    const d = deferred<ReturnType<typeof forecast>>();
    fetchMock.mockReturnValueOnce(d.promise);
    act(() => result.current.refetch(minsk));

    expect(byId(result.current.locations, '1')).toMatchObject({
      status: 'loading',
      error: undefined,
    });
  });

  it('does not start a second request while one is in flight', async () => {
    const d = deferred<ReturnType<typeof forecast>>();
    fetchMock.mockReturnValue(d.promise);
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add(minsk));

    act(() => result.current.refetch(minsk));
    act(() => result.current.refetch(minsk));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  });

  it('runs refetches of different cities in parallel without cancelling each other', async () => {
    const a = deferred<ReturnType<typeof forecast>>();
    const b = deferred<ReturnType<typeof forecast>>();
    fetchMock.mockReturnValueOnce(a.promise).mockReturnValueOnce(b.promise);
    const { result } = renderHook(() => useLocations());
    act(() => {
      result.current.add(minsk);
      result.current.add(poznan);
    });

    act(() => result.current.refetch(minsk));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    act(() => result.current.refetch(poznan));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    const firstSignal = fetchMock.mock.calls[0][3] as AbortSignal;
    expect(firstSignal.aborted).toBe(false);

    await act(async () => {
      a.resolve(forecast(1, 1));
      b.resolve(forecast(2, 2));
    });
    await waitFor(() => {
      expect(byId(result.current.locations, '1')?.status).toBe('success');
      expect(byId(result.current.locations, '2')?.status).toBe('success');
    });
    expect(byId(result.current.locations, '1')?.weather?.tempC).toBe(1);
    expect(byId(result.current.locations, '2')?.weather?.tempC).toBe(2);
  });
});

describe('useLocations: cancellation', () => {
  it('aborts the request when the city is removed during loading', async () => {
    const d = deferred<ReturnType<typeof forecast>>();
    fetchMock.mockReturnValueOnce(d.promise);
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add(minsk));
    act(() => result.current.refetch(minsk));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const signal = fetchMock.mock.calls[0][3] as AbortSignal;

    act(() => result.current.remove('1'));

    expect(signal.aborted).toBe(true);
    await act(async () => d.resolve(forecast(9, 9)));
    expect(result.current.locations).toEqual([]);
  });

  it('aborts in-flight requests on unmount', async () => {
    const d = deferred<ReturnType<typeof forecast>>();
    fetchMock.mockReturnValueOnce(d.promise);
    const { result, unmount } = renderHook(() => useLocations());
    act(() => result.current.add(minsk));
    act(() => result.current.refetch(minsk));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const signal = fetchMock.mock.calls[0][3] as AbortSignal;

    unmount();

    expect(signal.aborted).toBe(true);
  });

  it('ignores a rejection that arrives after abort', async () => {
    const d = deferred<ReturnType<typeof forecast>>();
    fetchMock.mockReturnValueOnce(d.promise);
    const { result } = renderHook(() => useLocations());
    act(() => result.current.add(minsk));
    act(() => result.current.refetch(minsk));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    act(() => result.current.remove('1'));
    await act(async () => d.reject(new Error('aborted')));

    expect(result.current.locations).toEqual([]);
  });
});
