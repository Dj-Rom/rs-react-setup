import { fetchForecast } from '../api/api';
import type { SavedLocation } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'weather-locations';

const toStored = (list: SavedLocation[]) =>
  list.map((l) => ({
    id: l.id,
    name: l.name,
    latitude: l.latitude,
    longitude: l.longitude,
    units: l.units,
    weather: l.weather,
  }));

const revive = (raw: unknown): SavedLocation[] =>
  Array.isArray(raw)
    ? raw
        .filter((x) => typeof x?.id === 'number' && typeof x?.name === 'string')
        .map((x) => ({ ...x, status: 'idle' }) as SavedLocation)
    : [];

export function useLocations() {
  const [locations, setLocations] = useLocalStorage<SavedLocation[]>(KEY, [], {
    serialize: toStored,
    deserialize: revive,
  });

  const patch = (id: number, changes: Partial<SavedLocation>) =>
    setLocations((prev) => prev.map((l) => (l.id === id ? { ...l, ...changes } : l)));

  const add = (loc: SavedLocation) =>
    setLocations((prev) =>
      prev.some((l) => l.id === loc.id)
        ? prev.map((l) => (l.id === loc.id ? { ...l, units: loc.units } : l))
        : [...prev, loc],
    );

  const remove = (id: number) => setLocations((prev) => prev.filter((l) => l.id !== id));

  const refetch = async (loc: SavedLocation) => {
    patch(loc.id, { status: 'loading', error: undefined });
    try {
      const { current } = await fetchForecast(
        loc.latitude,
        loc.longitude,
        'metric',
        AbortSignal.timeout(10000),
      );
      patch(loc.id, {
        status: 'success',
        weather: {
          tempC: current.temperature_2m,
          code: current.weather_code,
          fetchedAt: Date.now(),
        },
      });
    } catch (e) {
      patch(loc.id, {
        status: 'error',
        error: e instanceof Error ? e.message : 'Something went wrong',
      });
    }
  };

  return { locations, add, remove, refetch };
}
