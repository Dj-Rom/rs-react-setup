import { describe, it, expect } from 'vitest';
import { weatherIcon } from '../utils/weatherCode';

describe('weatherIcon', () => {
  it('returns sun for clear sky (0)', () => {
    expect(weatherIcon(0)).toBe('☀️');
  });

  it.each([1, 2, 3])('returns partly cloudy for code %i', (code) => {
    expect(weatherIcon(code)).toBe('⛅');
  });

  it.each([45, 48])('returns fog for code %i', (code) => {
    expect(weatherIcon(code)).toBe('🌫️');
  });

  it.each([51, 53, 55, 56, 57])('returns drizzle for code %i', (code) => {
    expect(weatherIcon(code)).toBe('🌦️');
  });

  it.each([61, 63, 65, 66, 67])('returns rain for code %i', (code) => {
    expect(weatherIcon(code)).toBe('🌧️');
  });

  it.each([71, 73, 75, 77])('returns snow for code %i', (code) => {
    expect(weatherIcon(code)).toBe('❄️');
  });

  it.each([80, 81, 82])('returns rain for rain showers code %i', (code) => {
    expect(weatherIcon(code)).toBe('🌧️');
  });

  it.each([85, 86])('returns snow for snow showers code %i', (code) => {
    expect(weatherIcon(code)).toBe('❄️');
  });

  it.each([95, 96, 99])('returns thunderstorm for code %i', (code) => {
    expect(weatherIcon(code)).toBe('⛈️');
  });

  describe('boundaries between ranges', () => {
    it.each([
      [3, '⛅'],
      [4, '🌦️'],
      [44, '🌦️'],
      [45, '🌫️'],
      [46, '🌦️'],
      [48, '🌫️'],
      [57, '🌦️'],
      [58, '🌧️'],
      [67, '🌧️'],
      [68, '❄️'],
      [77, '❄️'],
      [78, '🌧️'],
      [82, '🌧️'],
      [83, '❄️'],
      [86, '❄️'],
      [87, '⛈️'],
    ])('code %i returns %s', (code, icon) => {
      expect(weatherIcon(code)).toBe(icon);
    });
  });
});
