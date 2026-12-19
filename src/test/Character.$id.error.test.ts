import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API } from '../mocks/handlers';
import { mockList, renderRoute } from './Utils';

describe('/characters/$id route: errors', () => {
  it.each(['abc', '0', '-5', '1.5'])(
    'shows "not found" for the invalid id "%s" without calling the API',
    async (id) => {
      const requests: string[] = [];
      mockList();
      server.use(
        http.get(`${API}/:id`, ({ request }) => {
          requests.push(request.url);
          return HttpResponse.json({});
        }),
      );
      renderRoute(`/characters/${id}?page=1`);

      expect(await screen.findByText('Page not found')).toBeInTheDocument();
      expect(requests).toEqual([]);
    },
  );

  it('shows an error when the character does not exist', async () => {
    mockList();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderRoute('/characters/9999?page=1');

    expect(await screen.findByText(/Character 9999 not found/u)).toBeInTheDocument();
  });
});
