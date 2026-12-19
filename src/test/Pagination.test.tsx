import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import type { PaginationProps } from '../types/types';
import Pagination from '../components/Pagination';

function renderPagination(props: PaginationProps) {
  const rootRoute = createRootRoute();
  const charactersRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/characters',
    component: () => <Pagination {...props} />,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([charactersRoute]),
    history: createMemoryHistory({ initialEntries: ['/characters'] }),
  });

  render(<RouterProvider router={router} />);

  return router;
}

const info = (prev: string | null, next: string | null) => ({ count: 45, pages: 3, prev, next });

describe('Pagination', () => {
  it('on the first page shows only Next and the counter', async () => {
    renderPagination({ info: info(null, 'next'), page: 1 });

    expect(await screen.findByText('1 / 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Prev' })).not.toBeInTheDocument();
  });

  it('on a middle page shows Prev and Next', async () => {
    renderPagination({ info: info('prev', 'next'), page: 2 });

    expect(await screen.findByText('2 / 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Prev' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
  });

  it('on the last page shows only Prev', async () => {
    renderPagination({ info: info('prev', null), page: 3 });

    expect(await screen.findByText('3 / 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Prev' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('keeps the search in the Prev and Next links', async () => {
    renderPagination({ info: info('prev', 'next'), page: 2, search: 'morty' });

    expect(await screen.findByRole('link', { name: 'Prev' })).toHaveAttribute(
      'href',
      '/characters?page=1&search=morty',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/characters?page=3&search=morty',
    );
  });

  it('navigates to the next page on click', async () => {
    const user = userEvent.setup();
    const router = renderPagination({ info: info(null, 'next'), page: 1 });

    await user.click(await screen.findByRole('link', { name: 'Next' }));

    expect(router.state.location.search).toEqual({ page: 2 });
  });
});
