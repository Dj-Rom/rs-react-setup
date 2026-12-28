import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import {
  RouterProvider,
  createMemoryHistory,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { store } from '../../store';
import { ThemeProvider } from '../../context/ThemeContext';
import { Route as RootRoute } from '../../routes/__root';

const renderAt = (path: string) => {
  const indexRoute = createRoute({
    getParentRoute: () => RootRoute,
    path: '/',
    component: () => <p>Home page</p>,
  });
  const basketRoute = createRoute({
    getParentRoute: () => RootRoute,
    path: '/basket',
    component: () => <p>Basket page</p>,
  });
  const router = createRouter({
    routeTree: RootRoute.addChildren([indexRoute, basketRoute]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  return render(
    <Provider store={store}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Provider>,
  );
};

describe('RootComponent', () => {
  it('renders Header together with the matched child route', async () => {
    renderAt('/');
    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: /dark theme/iu })).toBeInTheDocument();
  });

  it('keeps Header on other routes', async () => {
    renderAt('/basket');
    expect(await screen.findByText('Basket page')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: /dark theme/iu })).toBeInTheDocument();
  });
});
