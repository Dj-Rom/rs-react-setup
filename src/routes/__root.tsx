import { createRootRoute, Outlet } from '@tanstack/react-router';
import { Link } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: () => (
    <>
      <h1>Character Catalog</h1>
      <nav>
        <Link to="/about">About</Link>
        <br />
        <Link to="/">Home</Link>
        <br />
        <Link to="/characters">Characters</Link>
      </nav>
      <Outlet />
    </>
  ),
  notFoundComponent: () => (
    <>
      <h1>404</h1>
      <p>Страница не найдена</p>
      <Link to="/">На главную</Link>
    </>
  ),
});
