import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleFavorite } from '../store/favoritesSlice';
import { selectIsFavorite } from '../store/selectors';
import styles from '../styles/Cart.module.css';
export function FavoriteButton({ id }: { id: string }) {
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector(selectIsFavorite(id));

  return (
    <button
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      className={`${styles.favorite} ${isFavorite ? styles.favoriteActive : ''}`}
      onClick={() => dispatch(toggleFavorite(id))}
    >
      {isFavorite ? '♥' : '♡'}
    </button>
  );
}
