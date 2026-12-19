import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API, rick } from '../mocks/handlers';
import { mockList, renderRoute } from './Utils';

describe('/characters route', () => {
  it('redirects / to /characters?page=1', async () => {
    mockList();
    const router = renderRoute('/');

    await screen.findByRole('link', { name: /Rick Sanchez/u });

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toEqual({ page: 1 });
  });

  it('renders characters from the API', async () => {
    mockList();
    renderRoute('/characters?page=1');

    expect(await screen.findByRole('link', { name: /Rick Sanchez/u })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Morty Smith/u })).toBeInTheDocument();
    expect(screen.queryByText('Nothing found')).not.toBeInTheDocument();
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

    expect(await screen.findByText(/Failed to fetch characters \(500\)/u)).toBeInTheDocument();
  });

  it('opens the character details next to the list', async () => {
    const user = userEvent.setup();
    mockList();
    const router = renderRoute('/characters?page=1');

    await user.click(await screen.findByRole('link', { name: /Rick Sanchez/u }));

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters/1');
    expect(screen.getByRole('link', { name: /Morty Smith/u })).toBeInTheDocument();
  });
});
