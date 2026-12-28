import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { store } from '../../store';
import { Route } from '../../routes/basket';

const renderBasket = () => {
  const rootRoute = createRootRoute({ component: Route.options.component });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ['/basket'] }),
  });
  return render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
};

describe('basket route', () => {
  it('renders the back link to the store inside the section', async () => {
    const { container } = renderBasket();
    const link = await screen.findByRole('link', { name: 'Back to store' });
    expect(link).toHaveAttribute('href', '/');
    expect(container.querySelector('section')).toContainElement(link);
  });

  it('renders the header and the cart summary as section children', async () => {
    const { container } = renderBasket();
    await screen.findByRole('link', { name: 'Back to store' });
    const section = container.querySelector('section');
    expect(section?.children).toHaveLength(2);
    expect(section?.firstElementChild?.tagName).toBe('HEADER');
  });
});
