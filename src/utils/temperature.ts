import type { Units } from '../types/weather';

export const toCelsius = (value: number, units: Units) =>
  units === 'imperial' ? ((value - 32) * 5) / 9 : value;

export const fromCelsius = (c: number, units: Units) =>
  units === 'imperial' ? (c * 9) / 5 + 32 : c;
