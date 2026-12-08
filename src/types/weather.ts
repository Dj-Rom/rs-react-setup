export type Units = 'metric' | 'imperial';

export interface GeocodingResponse {
  results?: {
    id: number;
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
    timezone: string;
  }[];
}

export interface SavedLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: RequestStatus;
  error?: string;
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherResponse {
  city: string;
  country: string;
  id: number;
  latitude: number;
  longitude: number;
  timezone: string;

  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    rain: number;
    showers: number;
    snowfall: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    surface_pressure: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
  };

  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
    precipitation_sum: number[];
  };
}
