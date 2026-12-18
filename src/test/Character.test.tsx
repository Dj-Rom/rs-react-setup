import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API, rick } from '../mocks/handlers';
import { mockList, morty, renderRoute } from '../test/Utils';

describe('/characters route', () => {
  it('redirects / to /characters?page=1', async () => {
    mockList();
    const router = renderRoute('/');

    await screen.findByRole('link', { name: /Rick Sanchez/ });

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toEqual({ page: 1 });
  });

  it('renders characters from the API', async () => {
    mockList();
    renderRoute('/characters?page=1');

    expect(await screen.findByRole('link', { name: /Rick Sanchez/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Morty Smith/ })).toBeInTheDocument();
    expect(screen.queryByText('Nothing found')).not.toBeInTheDocument();
  });

  it('falls back to page 1 for an invalid page param', async () => {
    const requests = mockList();
    renderRoute('/characters?page=abc');

    await screen.findByRole('link', { name: /Rick Sanchez/ });

    expect(requests[0].searchParams.get('page')).toBe('1');
  });

  it('sends the search from the URL to the API and fills the input', async () => {
    const requests = mockList([morty]);
    renderRoute('/characters?page=2&search=morty');

    await screen.findByRole('link', { name: /Morty Smith/ });

    expect(requests[0].searchParams.get('page')).toBe('2');
    expect(requests[0].searchParams.get('name')).toBe('morty');
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('morty');
  });

  it('searches from page 1 and updates the URL', async () => {
    const user = userEvent.setup();
    const requests = mockList();
    const router = renderRoute('/characters?page=3');

    await screen.findByRole('link', { name: /Rick Sanchez/ });
    await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), 'morty');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    await vi.waitFor(() => {
      expect(router.state.location.search).toEqual({ page: 1, search: 'morty' });
    });
    await vi.waitFor(() => {
      const last = requests[requests.length - 1];
      expect(last.searchParams.get('name')).toBe('morty');
      expect(last.searchParams.get('page')).toBe('1');
    });
  });

  it('shows "Nothing found" when the API answers 404', async () => {
    server.use(
      http.get(API, () => HttpResponse.json({ error: 'There is nothing here' }, { status: 404 })),
    );
    renderRoute('/characters?page=1&search=zzzz');

    expect(await screen.findByText('Nothing found')).toBeInTheDocument();
  });

  it('shows pagination only when there are several pages', async () => {
    mockList([rick], { count: 40, pages: 2, next: `${API}?page=2`, prev: null });
    renderRoute('/characters?page=1');

    expect(await screen.findByRole('link', { name: 'Next' })).toBeInTheDocument();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
  });

  it('shows an error when the API fails', async () => {
    server.use(http.get(API, () => new HttpResponse(null, { status: 500 })));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderRoute('/characters?page=1');

    expect(await screen.findByText(/Failed to fetch characters \(500\)/)).toBeInTheDocument();
  });

  it('opens the character details next to the list', async () => {
    const user = userEvent.setup();
    mockList();
    const router = renderRoute('/characters?page=1');

    await user.click(await screen.findByRole('link', { name: /Rick Sanchez/ }));

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters/1');
    expect(screen.getByRole('link', { name: /Morty Smith/ })).toBeInTheDocument();
  });
});
