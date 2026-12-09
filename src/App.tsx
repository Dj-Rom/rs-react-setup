import { useEffect, useState } from 'react';
import { fetchWeather } from './api/api';
import { SearchBar } from './components/searchBar/SearchBar';
import { SavedLocations } from './components/savedLocations/SavedLocations';
import { WeatherCard } from './components/weatherCard/WeatherCard';
import { Loader } from './components/loader/Loader';
import type { Units, WeatherResponse } from './types/weather';
import { toCelsius } from './utils/temperature';
import { useLocations } from './hooks/useLocationStates';
import { ErrorBoundary } from './components/errorBoundary/ErrorBoundary';
import { ErrorTestButton } from './components/errorBoundary/ErrorTestButton';
import './styles/App.css';
interface WeatherRequest {
  city: string;
  units: Units;
  seq: number;
}

function Dashboard() {
  const { locations, add, remove, refetch } = useLocations();
  const [unit, setUnit] = useState<Units>('metric');
  const [weatherUnit, setWeatherUnit] = useState<Units>('metric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [request, setRequest] = useState<WeatherRequest | null>(null);

  const isSaved = weather !== null && locations.some((l) => l.id === weather.id);

  const startRequest = (city: string, units: Units) => {
    const query = city.trim();
    if (!query) return;
    setError(null);
    setLoading(true);
    setRequest((prev) => ({ city: query, units, seq: (prev?.seq ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]);

    const run = async () => {
      try {
        const data = await fetchWeather(request.city, request.units, signal);
        if (controller.signal.aborted) return;
        setWeather(data);
        setWeatherUnit(request.units);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Something went wrong');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void run();

    return () => controller.abort();
  }, [request]);

  const addLocation = () => {
    if (!weather) return;
    add({
      id: weather.id,
      name: weather.city,
      latitude: weather.latitude,
      longitude: weather.longitude,
      units: weatherUnit,
      weather: {
        tempC: toCelsius(weather.current.temperature_2m, weatherUnit),
        code: weather.current.weather_code,
        fetchedAt: Date.now(),
      },
      status: 'success',
    });
  };

  return (
    <>
      <SearchBar onSearch={(name) => startRequest(name, unit)} unit={unit} onUnit={setUnit} />
      <SavedLocations
        locations={locations}
        onSelect={(loc) => {
          setUnit(loc.units);
          startRequest(loc.name, loc.units);
        }}
        onRefetch={refetch}
        onRemove={(loc) => remove(loc.id)}
      />
      {error && <p className="error">{error}</p>}
      {loading && <Loader />}
      {!loading && weather && (
        <>
          <WeatherCard weather={weather} unit={weatherUnit} />
          <button className="save-location" disabled={isSaved} onClick={addLocation}>
            {isSaved ? 'Saved' : 'Save to list'}
          </button>
        </>
      )}
      <ErrorTestButton />
    </>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}
