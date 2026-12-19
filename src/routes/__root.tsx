import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import Loader from '../components/Loader';
import styles from '../styles/root.module.css';
import RouteError from '../components/RouteError';

export const Route = createRootRoute({
  component: RootLayout,
  pendingComponent: Loader,
  errorComponent: RouteError,
  notFoundComponent: NotFound,
});

function RootLayout() {
  const linkProps = {
    className: styles.link,
    activeProps: { className: styles.active },
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>Character Catalog</h1>
        <nav className={styles.nav}>
          <Link to="/" activeOptions={{ exact: true }} {...linkProps}>
            Home
          </Link>
          <Link
            to="/characters"
            search={{ page: 1 }}
            activeOptions={{ includeSearch: false }}
            {...linkProps}
          >
            Characters
          </Link>
          <Link to="/about" {...linkProps}>
            About
          </Link>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}

function NotFound() {
  return (
    <main className={styles.notFound}>
      <h2 className={styles.code}>404</h2>
      <p>Page not found</p>
      <Link to="/" className={styles.link}>
        Back to home
      </Link>
    </main>
  );
}
