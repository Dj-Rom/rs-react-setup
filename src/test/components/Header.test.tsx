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
import { ThemeProvider } from '../../context/ThemeContext';
import { Header } from '../../components/Header';

const renderHeader = () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: Header }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  return render(
    <Provider store={store}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Provider>,
  );
};

describe('Header', () => {
  it('renders category filter, favorites filter, theme switch and basket link', async () => {
    renderHeader();
    expect(await screen.findByRole('combobox', { name: 'Category' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show favorites' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Dark theme' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Basket/iu })).toHaveAttribute('href', '/basket');
  });
});
