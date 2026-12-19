import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockList, renderRoute } from './Utils';

describe('/characters route: URL params and search reset', () => {
  it.each(['abc', '0', '-3', '1.5'])('falls back to page 1 for the page "%s"', async (page) => {
    const requests = mockList();
    renderRoute(`/characters?page=${page}`);

    await screen.findByRole('link', { name: /Rick Sanchez/u });

    expect(requests[0].searchParams.get('page')).toBe('1');
  });

  it('ignores a search that contains only spaces', async () => {
    const requests = mockList();
    renderRoute('/characters?page=1&search=%20%20');

    await screen.findByRole('link', { name: /Rick Sanchez/u });

    expect(requests[0].searchParams.has('name')).toBe(false);
  });

  it('removes the search from the URL when it is cleared', async () => {
    const user = userEvent.setup();
    mockList();
    const router = renderRoute('/characters?page=2&search=rick');

    await user.click(await screen.findByRole('button', { name: 'Clear' }));

    await vi.waitFor(() => {
      expect(router.state.location.search).toEqual({ page: 1 });
    });
  });
});
