import { http, HttpResponse } from 'msw';

export const API = 'https://rickandmortyapi.com/api/character';

export const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: [],
  url: `${API}/1`,
  created: '2017-11-04T18:48:46.250Z',
};

export const handlers = [
  http.get(API, () =>
    HttpResponse.json({
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [rick],
    }),
  ),
  http.get(`${API}/:id`, ({ params }) =>
    params.id === '1'
      ? HttpResponse.json(rick)
      : HttpResponse.json({ error: 'Character not found' }, { status: 404 }),
  ),
];
