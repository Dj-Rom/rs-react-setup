import styles from '../styles/FilterFavorite.module.css';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectFavoritesOnly, toggleFavoritesOnly } from '../store/filtersSlice';

export function FilterFavorite() {
  const dispatch = useAppDispatch();
  const isOnlyFavorite = useAppSelector(selectFavoritesOnly);
  return (
    <button onClick={() => dispatch(toggleFavoritesOnly())} className={styles.filterButton}>
      {isOnlyFavorite ? 'Show all' : ' Show  favorites'}
    </button>
  );
}
