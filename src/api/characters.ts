import type { Character, CharactersResponse } from '../types/types';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export interface FetchCharactersParams {
  page?: number;
  name?: string;
  status?: 'alive' | 'dead' | 'unknown';
  species?: string;
  type?: string;
  gender?: 'female' | 'male' | 'genderless' | 'unknown';
}

export type ApiError = Error & { status: number };

const createApiError = (status: number, message: string): ApiError =>
  Object.assign(new Error(message), { name: 'ApiError', status });

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof Error && error.name === 'ApiError';

const emptyResponse = (): CharactersResponse => ({
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
});

export async function fetchCharacters(
  params: FetchCharactersParams = {},
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const url = new URL(BASE_URL);

  Object.entries(params).forEach(([key, value]) => {
    const text = String(value ?? '').trim();
    if (text) url.searchParams.set(key, text);
  });

  const response = await fetch(url, { signal });

  if (response.status === 404) return emptyResponse();

  if (!response.ok) {
    throw createApiError(response.status, `Failed to fetch characters (${response.status})`);
  }

  return (await response.json()) as CharactersResponse;
}

export async function fetchCharacterById(id: number, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${BASE_URL}/${id}`, { signal });

  if (!response.ok) {
    const message =
      response.status === 404
        ? `Character ${id} not found`
        : `Failed to fetch character ${id} (${response.status})`;
    throw createApiError(response.status, message);
  }

  return (await response.json()) as Character;
}
