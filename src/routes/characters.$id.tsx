import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { fetchCharacterById } from '../api/characters';
import Loader from '../components/Loader';
import styles from '../styles/characterDetails.module.css';
import Thumb from '../components/Thumb';
import RouteError from '../components/RouteError';
export const Route = createFileRoute('/characters/$id')({
  loader: ({ params, abortController }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id <= 0) throw notFound();
    return fetchCharacterById(id, abortController.signal);
  },
  component: CharacterDetails,
  pendingComponent: Loader,
  errorComponent: RouteError,
});

function CharacterDetails() {
  const character = Route.useLoaderData();
  const search = Route.useSearch();
  const rows = [
    ['ID', character.id],
    ['Status', character.status],
    ['Species', character.species],
    ['Gender', character.gender],
    ['Origin', character.origin.name],
    ['Location', character.location.name],
  ];

  return (
    <aside className={styles.card}>
      <Link to="/characters" search={search} className={styles.close} aria-label="Close">
        ✕
      </Link>
      <Thumb key={character.image} src={character.image} />
      <h2 className={styles.name}>{character.name}</h2>
      <dl className={styles.info}>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.row}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
