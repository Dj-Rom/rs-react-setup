import { useState } from 'react';
import { fetchWeather } from './api/api';
import { SearchBar } from './components/searchBar/SearchBar';
import { SavedLocations } from './components/savedLocations/SavedLocations';
import { WeatherCard } from './components/weatherCard/WeatherCard';
import { Loader } from './components/loader/Loader';
import type { Units, WeatherResponse } from './types/weather';
import { toCelsius } from './utils/temperature';
import { useLocations } from './hooks/useLocationStates';

export function App() {
  const { locations, add, remove, refetch } = useLocations();
  const [unit, setUnit] = useState<Units>('metric');
  const [weatherUnit, setWeatherUnit] = useState<Units>('metric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);

  const isSaved = weather !== null && locations.some((l) => l.id === weather.id);

  const loadWeather = async (cityName: string, units: Units, signal?: AbortSignal) => {
    const query = cityName.trim();
    if (!query) return;
    setError(null);
    setLoading(true);
    try {
      setWeather(await fetchWeather(query, units, signal));
      setWeatherUnit(units);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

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
      <SearchBar
        onSearch={(name) => loadWeather(name, unit, AbortSignal.timeout(10000))}
        unit={unit}
        onUnit={setUnit}
      />
      <SavedLocations
        locations={locations}
        onSelect={(loc) => {
          setUnit(loc.units);
          return loadWeather(loc.name, loc.units, AbortSignal.timeout(10000));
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
    </>
  );
}
