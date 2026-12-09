import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchForecast, fetchWeather } from '../api/api';

const fetchMock = vi.fn();

const forecastBody = {
  timezone: 'Europe/Warsaw',
  current: { temperature_2m: 3.5, weather_code: 1 },
  daily: { time: ['2026-12-09'] },
};

const geoBody = {
  results: [
    {
      id: 3088171,
      name: 'Poznan',
      country: 'Poland',
      latitude: 52.40692,
      longitude: 16.92993,
    },
  ],
};

const okResponse = (body: unknown) => ({ ok: true, json: async () => body });
const failResponse = () => ({ ok: false, json: async () => ({}) });

const calledUrl = (index: number) => new URL(String(fetchMock.mock.calls[index][0]));

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe('fetchForecast', () => {
  it('requests metric units by default without unit overrides', async () => {
    fetchMock.mockResolvedValueOnce(okResponse(forecastBody));

    await fetchForecast(52.4, 16.9);

    const url = calledUrl(0);
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe('52.4');
    expect(url.searchParams.get('longitude')).toBe('16.9');
    expect(url.searchParams.get('timezone')).toBe('auto');
    expect(url.searchParams.get('current')).toContain('temperature_2m');
    expect(url.searchParams.get('current')).toContain('weather_code');
    expect(url.searchParams.get('daily')).toContain('temperature_2m_max');
    expect(url.searchParams.has('temperature_unit')).toBe(false);
    expect(url.searchParams.has('wind_speed_unit')).toBe(false);
    expect(url.searchParams.has('precipitation_unit')).toBe(false);
  });

  it('adds imperial unit params for imperial', async () => {
    fetchMock.mockResolvedValueOnce(okResponse(forecastBody));

    await fetchForecast(52.4, 16.9, 'imperial');

    const url = calledUrl(0);
    expect(url.searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(url.searchParams.get('wind_speed_unit')).toBe('mph');
    expect(url.searchParams.get('precipitation_unit')).toBe('inch');
  });

  it('returns the parsed response body', async () => {
    fetchMock.mockResolvedValueOnce(okResponse(forecastBody));

    await expect(fetchForecast(1, 2)).resolves.toEqual(forecastBody);
  });

  it('passes the abort signal to fetch', async () => {
    fetchMock.mockResolvedValueOnce(okResponse(forecastBody));
    const controller = new AbortController();

    await fetchForecast(1, 2, 'metric', controller.signal);

    expect(fetchMock.mock.calls[0][1]).toEqual({ signal: controller.signal });
  });

  it('throws when the response is not ok', async () => {
    fetchMock.mockResolvedValueOnce(failResponse());

    await expect(fetchForecast(1, 2)).rejects.toThrow('Failed to fetch weather data');
  });

  it('propagates network errors', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('network down'));

    await expect(fetchForecast(1, 2)).rejects.toThrow('network down');
  });
});

describe('fetchWeather', () => {
  it('geocodes the city, then fetches the forecast and merges both', async () => {
    fetchMock
      .mockResolvedValueOnce(okResponse(geoBody))
      .mockResolvedValueOnce(okResponse(forecastBody));

    const result = await fetchWeather('Poznan', 'metric');

    expect(result).toEqual({
      id: '3088171',
      city: 'Poznan',
      country: 'Poland',
      latitude: 52.40692,
      longitude: 16.92993,
      ...forecastBody,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const geoUrl = calledUrl(0);
    expect(geoUrl.origin + geoUrl.pathname).toBe('https://geocoding-api.open-meteo.com/v1/search');
    expect(geoUrl.searchParams.get('name')).toBe('Poznan');
    expect(geoUrl.searchParams.get('count')).toBe('1');

    const forecastUrl = calledUrl(1);
    expect(forecastUrl.searchParams.get('latitude')).toBe('52.40692');
    expect(forecastUrl.searchParams.get('longitude')).toBe('16.92993');
  });

  it('url-encodes the city name', async () => {
    fetchMock
      .mockResolvedValueOnce(okResponse(geoBody))
      .mockResolvedValueOnce(okResponse(forecastBody));

    await fetchWeather('São Paulo & co', 'metric');

    expect(String(fetchMock.mock.calls[0][0])).toContain(
      `name=${encodeURIComponent('São Paulo & co')}`,
    );
  });

  it('forwards units to the forecast request', async () => {
    fetchMock
      .mockResolvedValueOnce(okResponse(geoBody))
      .mockResolvedValueOnce(okResponse(forecastBody));

    await fetchWeather('Poznan', 'imperial');

    expect(calledUrl(1).searchParams.get('temperature_unit')).toBe('fahrenheit');
  });

  it('passes the same signal to both requests', async () => {
    fetchMock
      .mockResolvedValueOnce(okResponse(geoBody))
      .mockResolvedValueOnce(okResponse(forecastBody));
    const controller = new AbortController();

    await fetchWeather('Poznan', 'metric', controller.signal);

    expect(fetchMock.mock.calls[0][1]).toEqual({ signal: controller.signal });
    expect(fetchMock.mock.calls[1][1]).toEqual({ signal: controller.signal });
  });

  it('falls back to an empty country when the geocoder has none', async () => {
    const { country: _country, ...withoutCountry } = geoBody.results[0];
    fetchMock
      .mockResolvedValueOnce(okResponse({ results: [withoutCountry] }))
      .mockResolvedValueOnce(okResponse(forecastBody));

    const result = await fetchWeather('Poznan', 'metric');

    expect(result.country).toBe('');
  });

  it('throws when the geocoding request fails', async () => {
    fetchMock.mockResolvedValueOnce(failResponse());

    await expect(fetchWeather('Poznan', 'metric')).rejects.toThrow('Failed to find city');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws "not found" when results are missing', async () => {
    fetchMock.mockResolvedValueOnce(okResponse({}));

    await expect(fetchWeather('Nowhereville', 'metric')).rejects.toThrow(
      'City "Nowhereville" not found',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws "not found" when results are empty', async () => {
    fetchMock.mockResolvedValueOnce(okResponse({ results: [] }));

    await expect(fetchWeather('Nowhereville', 'metric')).rejects.toThrow(
      'City "Nowhereville" not found',
    );
  });

  it('propagates a forecast failure after a successful geocode', async () => {
    fetchMock.mockResolvedValueOnce(okResponse(geoBody)).mockResolvedValueOnce(failResponse());

    await expect(fetchWeather('Poznan', 'metric')).rejects.toThrow('Failed to fetch weather data');
  });
});
