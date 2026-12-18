import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API } from '../mocks/handlers';
import { mockList, renderRoute } from '../test/Utils';

describe('/characters/$id route', () => {
  it('shows the character details', async () => {
    mockList();
    renderRoute('/characters/1?page=1');

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();

    const details = screen.getByRole('complementary');
    const row = (label: string) => within(details).getByText(label).nextElementSibling;

    expect(row('Status')).toHaveTextContent('Alive');
    expect(row('Species')).toHaveTextContent('Human');
    expect(row('Gender')).toHaveTextContent('Male');
    expect(row('Origin')).toHaveTextContent('Earth (C-137)');
    expect(row('Location')).toHaveTextContent('Citadel of Ricks');
  });

  it('keeps the list visible next to the details', async () => {
    mockList();
    renderRoute('/characters/1?page=1');

    await screen.findByRole('heading', { name: 'Rick Sanchez' });

    expect(screen.getByRole('link', { name: /Morty Smith/ })).toBeInTheDocument();
  });

  it('closes the details and keeps page and search in the URL', async () => {
    const user = userEvent.setup();
    mockList();
    const router = renderRoute('/characters/1?page=2&search=rick');

    await user.click(await screen.findByRole('link', { name: 'Close' }));

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');
    });
    expect(router.state.location.search).toEqual({ page: 2, search: 'rick' });
    expect(screen.queryByRole('heading', { name: 'Rick Sanchez' })).not.toBeInTheDocument();
  });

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

    expect(await screen.findByText(/Character 9999 not found/)).toBeInTheDocument();
  });
});
