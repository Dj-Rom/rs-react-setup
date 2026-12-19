const PAGE_SIZE = 20;
const TOTAL = 45;
const API = 'https://rickandmortyapi.com/api/character';

const NAMES: Record<number, string> = {
  1: 'Rick Sanchez',
  2: 'Morty Smith',
  3: 'Summer Smith',
  4: 'Beth Smith',
  5: 'Jerry Smith',
  6: 'Evil Morty',
};

function makeCharacter(id: number) {
  return {
    id,
    name: NAMES[id] ?? `Character ${id}`,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: `${API}/avatar/${id}.jpeg`,
    episode: [],
    url: `${API}/${id}`,
    created: '2017-11-04T18:48:46.250Z',
  };
}

const characters = Array.from({ length: TOTAL }, (_, index) => makeCharacter(index + 1));

type MockResponse = { status: number; body: unknown };

function list(url: URL): MockResponse {
  const name = (url.searchParams.get('name') ?? '').toLowerCase();
  const page = Number(url.searchParams.get('page') ?? 1);
  const matches = characters.filter((character) => character.name.toLowerCase().includes(name));
  const pages = Math.ceil(matches.length / PAGE_SIZE);

  if (matches.length === 0 || page > pages) {
    return { status: 404, body: { error: 'There is nothing here' } };
  }

  const link = (target: number) => `${API}?page=${target}`;
  const info = {
    count: matches.length,
    pages,
    next: page < pages ? link(page + 1) : null,
    prev: page > 1 ? link(page - 1) : null,
  };
  const start = (page - 1) * PAGE_SIZE;

  return { status: 200, body: { info, results: matches.slice(start, start + PAGE_SIZE) } };
}

export function respond(url: URL): MockResponse {
  const match = /\/api\/character\/(\d+)$/u.exec(url.pathname);

  if (!match) return list(url);

  const found = characters.find((character) => character.id === Number(match[1]));

  return found
    ? { status: 200, body: found }
    : { status: 404, body: { error: 'Character not found' } };
}
