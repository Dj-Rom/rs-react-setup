import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherCard } from '../components/weatherCard/WeatherCard';
import type { WeatherResponse } from '../types/weather';

const makeWeather = (current: Partial<WeatherResponse['current']> = {}): WeatherResponse =>
  ({
    id: '1',
    city: 'Poznan',
    country: 'Poland',
    latitude: 52.4,
    longitude: 16.9,
    timezone: 'Europe/Warsaw',
    current: {
      time: '2026-12-09T12:00',
      temperature_2m: 3.6,
      relative_humidity_2m: 81,
      apparent_temperature: 0.4,
      is_day: 1,
      precipitation: 1.2,
      rain: 0.8,
      showers: 0.4,
      snowfall: 0.5,
      weather_code: 3,
      cloud_cover: 90,
      pressure_msl: 1010,
      surface_pressure: 1000,
      wind_speed_10m: 16.6,
      wind_direction_10m: 200,
      wind_gusts_10m: 30,
      ...current,
    },
    daily: {} as WeatherResponse['daily'],
  }) as WeatherResponse;

const detail = (label: string) => screen.getByText(label).closest('.weather-detail') as HTMLElement;

describe('WeatherCard (full)', () => {
  it('shows city, country and rounded temperature', () => {
    render(<WeatherCard weather={makeWeather()} />);

    expect(screen.getByRole('heading', { name: 'Poznan, Poland' })).toBeInTheDocument();
    expect(screen.getByText('4°')).toBeInTheDocument();
    expect(screen.getByText('Current temperature')).toBeInTheDocument();
  });

  it('rounds negative temperatures', () => {
    render(<WeatherCard weather={makeWeather({ temperature_2m: -3.7 })} />);

    expect(screen.getByText('-4°')).toBeInTheDocument();
  });

  it('shows the formatted time', () => {
    render(<WeatherCard weather={makeWeather()} />);

    const expected = new Date('2026-12-09T12:00').toLocaleString();
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('shows daytime and night status', () => {
    const { rerender } = render(<WeatherCard weather={makeWeather({ is_day: 1 })} />);
    expect(screen.getByText('☀️ Daytime')).toBeInTheDocument();

    rerender(<WeatherCard weather={makeWeather({ is_day: 0 })} />);
    expect(screen.getByText('🌙 Night')).toBeInTheDocument();
    expect(screen.queryByText('☀️ Daytime')).not.toBeInTheDocument();
  });

  it('renders all six detail tiles with values', () => {
    render(<WeatherCard weather={makeWeather()} />);

    expect(within(detail('Feels like')).getByText('0.4°')).toBeInTheDocument();
    expect(within(detail('Humidity')).getByText('81%')).toBeInTheDocument();
    expect(within(detail('Precipitation')).getByText('1.2 mm')).toBeInTheDocument();
    expect(within(detail('Rain')).getByText('0.8 mm')).toBeInTheDocument();
    expect(within(detail('Showers')).getByText('0.4 mm')).toBeInTheDocument();
    expect(within(detail('Snowfall')).getByText('0.5 cm')).toBeInTheDocument();
  });

  it('shows wind speed in km/h by default', () => {
    render(<WeatherCard weather={makeWeather()} />);

    expect(screen.getByText('16.6 km/h')).toBeInTheDocument();
  });
});

describe('WeatherCard units', () => {
  it('uses imperial labels for imperial', () => {
    render(<WeatherCard weather={makeWeather()} unit="imperial" />);

    expect(within(detail('Precipitation')).getByText('1.2 in')).toBeInTheDocument();
    expect(within(detail('Rain')).getByText('0.8 in')).toBeInTheDocument();
    expect(within(detail('Showers')).getByText('0.4 in')).toBeInTheDocument();
    expect(within(detail('Snowfall')).getByText('0.5 in')).toBeInTheDocument();
    expect(screen.getByText('16.6 mph')).toBeInTheDocument();
    expect(screen.queryByText(/km\/h|mm|cm/)).not.toBeInTheDocument();
  });

  it('uses metric labels for metric', () => {
    render(<WeatherCard weather={makeWeather()} unit="metric" />);

    expect(screen.queryByText(/mph| in$/)).not.toBeInTheDocument();
  });
});

describe('WeatherCard compact', () => {
  it('adds the compact class', () => {
    const { container } = render(<WeatherCard weather={makeWeather()} compact />);

    expect(container.querySelector('section')).toHaveClass('weather-card', 'weather-card--compact');
  });

  it('hides header, time, day status and main temperature', () => {
    render(<WeatherCard weather={makeWeather()} compact />);

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByText('Current temperature')).not.toBeInTheDocument();
    expect(screen.queryByText(/Daytime|Night/)).not.toBeInTheDocument();
    expect(screen.queryByText('4°')).not.toBeInTheDocument();
  });

  it('still shows details and wind', () => {
    render(<WeatherCard weather={makeWeather()} compact unit="imperial" />);

    expect(within(detail('Humidity')).getByText('81%')).toBeInTheDocument();
    expect(screen.getByText('16.6 mph')).toBeInTheDocument();
  });

  it('does not add the compact class in full mode', () => {
    const { container } = render(<WeatherCard weather={makeWeather()} />);

    expect(container.querySelector('section')).not.toHaveClass('weather-card--compact');
  });
});
