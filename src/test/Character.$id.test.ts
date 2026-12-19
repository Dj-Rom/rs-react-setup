import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API, rick } from '../mocks/handlers';
import { fetchCharacterById, fetchCharacters, isApiError } from '../api/characters';

const emptyInfo = { count: 0, pages: 0, next: null, prev: null };

function captureQuery() {
  const captured = { search: '' };

  server.use(
    http.get(API, ({ request }) => {
      captured.search = new URL(request.url).search;
      return HttpResponse.json({ info: emptyInfo, results: [] });
    }),
  );

  return captured;
}

describe('fetchCharacters', () => {
  it('returns characters', async () => {
    const data = await fetchCharacters();

    expect(data.results).toEqual([rick]);
    expect(data.info.count).toBe(1);
  });

  it('returns an empty result on 404', async () => {
    server.use(
      http.get(API, () => HttpResponse.json({ error: 'There is nothing here' }, { status: 404 })),
    );

    const data = await fetchCharacters({ name: 'zzzz' });

    expect(data.results).toEqual([]);
    expect(data.info.count).toBe(0);
  });

  it('throws ApiError on 500', async () => {
    server.use(http.get(API, () => new HttpResponse(null, { status: 500 })));

    const error = await fetchCharacters().catch((e: unknown) => e);

    expect(isApiError(error)).toBe(true);
    expect(error).toMatchObject({ status: 500 });
  });
});

describe('fetchCharacters query params', () => {
  it('sends page and name, trimmed, and skips empty values', async () => {
    const query = captureQuery();

    await fetchCharacters({ page: 2, name: ' rick ', species: '' });

    expect(query.search).toBe('?page=2&name=rick');
  });

  it('skips params that are undefined', async () => {
    const query = captureQuery();

    await fetchCharacters({ page: undefined, name: 'rick' });

    expect(query.search).toBe('?name=rick');
  });
});

describe('fetchCharacterById', () => {
  it('returns one character', async () => {
    expect(await fetchCharacterById(1)).toEqual(rick);
  });

  it('throws ApiError with status 404 when not found', async () => {
    const error = await fetchCharacterById(9999).catch((e: unknown) => e);

    expect(isApiError(error)).toBe(true);
    expect(error).toMatchObject({ status: 404, message: 'Character 9999 not found' });
  });

  it('throws ApiError with a generic message on other statuses', async () => {
    server.use(http.get(`${API}/:id`, () => new HttpResponse(null, { status: 500 })));

    const error = await fetchCharacterById(1).catch((e: unknown) => e);

    expect(error).toMatchObject({ status: 500, message: 'Failed to fetch character 1 (500)' });
  });
});

describe('isApiError', () => {
  it('rejects values that are not API errors', () => {
    expect(isApiError(new Error('boom'))).toBe(false);
    expect(isApiError('boom')).toBe(false);
    expect(isApiError(null)).toBe(false);
  });
});
