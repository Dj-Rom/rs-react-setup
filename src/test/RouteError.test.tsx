import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { API } from '../mocks/handlers';
import { renderRoute } from './Utils';

describe('RouteError', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('shows the error message with Retry and Back to catalog', async () => {
    server.use(http.get(API, () => new HttpResponse(null, { status: 500 })));
    renderRoute('/characters?page=1');

    const alert = await screen.findByRole('alert');

    expect(alert).toHaveTextContent('Something went wrong');
    expect(alert).toHaveTextContent('Failed to fetch characters (500)');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to catalog' })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
  });

  it('reloads the route when Retry is clicked', async () => {
    const user = userEvent.setup();
    server.use(http.get(API, () => new HttpResponse(null, { status: 500 }), { once: true }));
    renderRoute('/characters?page=1');

    await user.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('link', { name: /Rick Sanchez/u })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('leads back to the catalog from a missing character', async () => {
    const user = userEvent.setup();
    const router = renderRoute('/characters/9999?page=3');

    expect(await screen.findByText('Character 9999 not found')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to catalog' }));

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');
    });
    expect(router.state.location.search).toEqual({ page: 1 });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
