import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API } from '../mocks/handlers';
import { mockList, morty, renderRoute } from './Utils';
describe('/characters route: page and search params', () => {
  it('falls back to page 1 for an invalid page param', async () => {
    const requests = mockList();
    renderRoute('/characters?page=abc');
    await screen.findByRole('link', { name: /Rick Sanchez/u });
    expect(requests[0].searchParams.get('page')).toBe('1');
  });
  it('sends the search from the URL to the API and fills the input', async () => {
    const requests = mockList([morty]);
    renderRoute('/characters?page=2&search=morty');
    await screen.findByRole('link', { name: /Morty Smith/u });
    expect(requests[0].searchParams.get('page')).toBe('2');
    expect(requests[0].searchParams.get('name')).toBe('morty');
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('morty');
  });
  it('searches from page 1 and updates the URL', async () => {
    const user = userEvent.setup();
    const requests = mockList();
    const router = renderRoute('/characters?page=3');
    await screen.findByRole('link', { name: /Rick Sanchez/u });
    await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), 'morty');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await vi.waitFor(() => {
      expect(router.state.location.search).toEqual({ page: 1, search: 'morty' });
    });
    await vi.waitFor(() => {
      const last = requests.at(-1);
      expect(last?.searchParams.get('name')).toBe('morty');
      expect(last?.searchParams.get('page')).toBe('1');
    });
  });
  it('shows "Nothing found" when the API answers 404', async () => {
    server.use(
      http.get(API, () => HttpResponse.json({ error: 'There is nothing here' }, { status: 404 })),
    );
    renderRoute('/characters?page=1&search=zzzz');
    expect(await screen.findByText('Nothing found')).toBeInTheDocument();
  });
});
