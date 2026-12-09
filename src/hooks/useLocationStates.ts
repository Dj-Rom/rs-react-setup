import { useCallback, useEffect, useRef } from 'react';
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
  const controllers = useRef(new Map<number, AbortController>());

  const patch = useCallback(
    (id: number, changes: Partial<SavedLocation>) =>
      setLocations((prev) => prev.map((l) => (l.id === id ? { ...l, ...changes } : l))),
    [setLocations],
  );

  const add = (loc: SavedLocation) =>
    setLocations((prev) =>
      prev.some((l) => l.id === loc.id)
        ? prev.map((l) => (l.id === loc.id ? { ...l, units: loc.units } : l))
        : [...prev, loc],
    );

  const remove = (id: number) => setLocations((prev) => prev.filter((l) => l.id !== id));

  const refetch = (loc: SavedLocation) => patch(loc.id, { status: 'loading', error: undefined });

  useEffect(() => {
    const map = controllers.current;

    const ids = new Set(locations.map((l) => l.id));
    for (const [id, controller] of map) {
      if (!ids.has(id)) {
        controller.abort();
        map.delete(id);
      }
    }

    for (const loc of locations) {
      if (loc.status !== 'loading' || map.has(loc.id)) continue;

      const controller = new AbortController();
      map.set(loc.id, controller);
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]);

      const run = async () => {
        try {
          const { current } = await fetchForecast(loc.latitude, loc.longitude, 'metric', signal);
          if (controller.signal.aborted) return;
          patch(loc.id, {
            status: 'success',
            weather: {
              tempC: current.temperature_2m,
              code: current.weather_code,
              fetchedAt: Date.now(),
            },
          });
        } catch (e) {
          if (controller.signal.aborted) return;

          patch(loc.id, {
            status: 'error',
            error: e instanceof Error ? e.message : 'Something went wrong',
          });
        } finally {
          if (map.get(loc.id) === controller) map.delete(loc.id);
        }
      };
      void run();
    }
  }, [locations, patch]);

  useEffect(() => {
    const map = controllers.current;
    return () => {
      for (const controller of map.values()) controller.abort();
      map.clear();
    };
  }, []);

  return { locations, add, remove, refetch };
}
