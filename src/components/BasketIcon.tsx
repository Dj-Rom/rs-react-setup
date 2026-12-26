import { Link } from '@tanstack/react-router';
import { useAppSelector } from '../store/hooks';
import { selectCartCount } from '../store/selectors';
import styles from '../styles/BasketIcon.module.css';

export function BasketIcon() {
  const count = useAppSelector(selectCartCount);

  return (
    <Link to="/basket" className={styles.basket} aria-label={`Basket, ${count} items`}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 6h18l-2 13H5L3 6z" />
        <path d="M8 6V4a4 4 0 0 1 8 0v2" />
      </svg>
      {count > 0 && <span className={styles.badge}>{count}</span>}
    </Link>
  );
}
