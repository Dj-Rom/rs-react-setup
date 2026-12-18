import { createFileRoute, ErrorComponent, Link, Outlet } from '@tanstack/react-router';
import { fetchCharacters } from '../api/characters';
import Loader from '../components/Loader';
import styles from '../styles/character.module.css';
import Thumb from '../components/Thumb';

type CharactersSearch = { page: number; search?: string };

export const Route = createFileRoute('/characters')({
  validateSearch: (raw: Record<string, unknown>): CharactersSearch => {
    const page = Number(raw.page);

    return {
      page: Number.isInteger(page) && page > 0 ? page : 1,
      search: raw.search ? String(raw.search).trim() || undefined : undefined,
    };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps, abortController }) =>
    fetchCharacters({ page: deps.page, name: deps.search }, abortController.signal),
  component: CharactersPage,
  pendingComponent: Loader,
  errorComponent: ErrorComponent,
});

function CharactersPage() {
  const { results, info } = Route.useLoaderData();
  const { page, search } = Route.useSearch();

  return (
    <section className={styles.page}>
      {results.length === 0 && <p className={styles.empty}>Nothing found</p>}

      <div className={styles.layout}>
        <ul className={styles.list}>
          {results.map((character) => (
            <li key={character.id}>
              <Link
                to="/characters/$id"
                params={{ id: String(character.id) }}
                search={{ page, search }}
                className={styles.item}
                activeProps={{ className: styles.active }}
              >
                <Thumb key={character.image} src={character.image} />
                {character.name}
              </Link>
            </li>
          ))}
        </ul>

        <Outlet />
      </div>

      {info.pages > 1 && (
        <nav className={styles.pagination}>
          {info.prev && (
            <Link to="/characters" search={{ page: page - 1, search }} className={styles.button}>
              Prev
            </Link>
          )}
          <span>
            {page} / {info.pages}
          </span>
          {info.next && (
            <Link to="/characters" search={{ page: page + 1, search }} className={styles.button}>
              Next
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
