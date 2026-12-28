import { render, screen } from '@testing-library/react';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router';
import { describe, expect, it, vi } from 'vitest';
import { Route } from '../../routes/index';

vi.mock('../../components/ProductList', () => ({
  ProductList: () => <div>Product list stub</div>,
}));

describe('index route', () => {
  it('renders ProductList at /', async () => {
    const rootRoute = createRootRoute({ component: Route.options.component });
    const router = createRouter({
      routeTree: rootRoute,
      history: createMemoryHistory({ initialEntries: ['/'] }),
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByText('Product list stub')).toBeInTheDocument();
  });
});
