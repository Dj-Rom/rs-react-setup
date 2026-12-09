import type { GeocodingResponse, Units, WeatherResponse } from '../types/weather';

const CURRENT =
  'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m';
const DAILY =
  'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum';

export async function fetchForecast(
  latitude: number,
  longitude: number,
  units: Units = 'metric',
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: CURRENT,
    daily: DAILY,
    timezone: 'auto',
  });
  if (units === 'imperial') {
    params.set('temperature_unit', 'fahrenheit');
    params.set('wind_speed_unit', 'mph');
    params.set('precipitation_unit', 'inch');
  }
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });
  if (!res.ok) throw new Error('Failed to fetch weather data');
  return (await res.json()) as Pick<WeatherResponse, 'timezone' | 'current' | 'daily'>;
}

export async function fetchWeather(
  city: string,
  units: Units,
  signal?: AbortSignal,
): Promise<WeatherResponse> {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
    { signal },
  );
  if (!geoRes.ok) throw new Error('Failed to find city');
  const place = ((await geoRes.json()) as GeocodingResponse).results?.[0];
  if (!place) throw new Error(`City "${city}" not found`);

  const forecast = await fetchForecast(place.latitude, place.longitude, units, signal);
  return {
    id: String(place.id),
    city: place.name,
    country: place.country ?? '',
    latitude: place.latitude,
    longitude: place.longitude,
    ...forecast,
  };
}
