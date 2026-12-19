import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { fetchCharacters } from '../api/characters';
import Loader from '../components/Loader';
import styles from '../styles/character.module.css';
import Thumb from '../components/Thumb';
import SearchForm from '../components/SearchForm';
import Pagination from '../components/Pagination';
import type { CharactersSearch } from '../types/types';
import RouteError from '../components/RouteError';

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
  errorComponent: RouteError,
});

function CharactersPage() {
  const navigate = Route.useNavigate();

  const handleSearch = (value: string) => {
    void navigate({
      to: '/characters',
      search: { page: 1, search: value || undefined },
    });
  };
  const { results, info } = Route.useLoaderData();
  const { page, search } = Route.useSearch();

  return (
    <section className={styles.page}>
      <SearchForm key={search ?? ''} initialValue={search} onSearch={handleSearch} />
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

      {info.pages > 1 && <Pagination info={info} page={page} search={search} />}
    </section>
  );
}
