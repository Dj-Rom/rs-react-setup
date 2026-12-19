import { render } from '@testing-library/react';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { http, HttpResponse } from 'msw';
import { routeTree } from '../routeTree.gen';
import type { CharactersInfo } from '../types/types';
import { server } from '../mocks/server';
import { API, rick } from '../mocks/handlers';

export const morty = {
  ...rick,
  id: 2,
  name: 'Morty Smith',
  image: 'https://example.com/morty.jpeg',
};

const defaultInfo: CharactersInfo = { count: 2, pages: 1, next: null, prev: null };

export function mockList(results = [rick, morty], info = defaultInfo) {
  const requests: URL[] = [];

  server.use(
    http.get(API, ({ request }) => {
      requests.push(new URL(request.url));
      return HttpResponse.json({ info, results });
    }),
  );

  return requests;
}

export function renderRoute(url: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
    defaultPendingMinMs: 0,
  });

  render(<RouterProvider router={router} />);

  return router;
}
