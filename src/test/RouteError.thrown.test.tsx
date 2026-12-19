import { render, screen } from '@testing-library/react';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import RouteError from '../components/RouteError';

describe('RouteError with a non-Error value', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('shows the thrown value when it is not an Error', async () => {
    const rootRoute = createRootRoute({ errorComponent: RouteError });
    const failingRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/',
      loader: () => {
        throw 'boom';
      },
    });
    const router = createRouter({
      routeTree: rootRoute.addChildren([failingRoute]),
      history: createMemoryHistory({ initialEntries: ['/'] }),
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('boom');
  });
});
