import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API, rick } from '../mocks/handlers';
import { fetchCharacterById, fetchCharacters, isApiError } from '../api/characters';

const emptyInfo = { count: 0, pages: 0, next: null, prev: null };

describe('fetchCharacters', () => {
  it('returns characters', async () => {
    const data = await fetchCharacters();

    expect(data.results).toEqual([rick]);
    expect(data.info.count).toBe(1);
  });

  it('sends page and name as query params', async () => {
    let requested = '';
    server.use(
      http.get(API, ({ request }) => {
        requested = new URL(request.url).search;
        return HttpResponse.json({ info: emptyInfo, results: [] });
      }),
    );

    await fetchCharacters({ page: 2, name: ' rick ', species: '' });

    expect(requested).toBe('?page=2&name=rick');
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

    const error = await fetchCharacters().catch((e) => e);

    expect(isApiError(error)).toBe(true);
    expect(error.status).toBe(500);
  });
});

describe('fetchCharacterById', () => {
  it('returns one character', async () => {
    expect(await fetchCharacterById(1)).toEqual(rick);
  });

  it('throws ApiError with status 404 when not found', async () => {
    const error = await fetchCharacterById(9999).catch((e) => e);

    expect(isApiError(error)).toBe(true);
    expect(error.status).toBe(404);
  });
});
