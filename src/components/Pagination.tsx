import styles from '../styles/character.module.css';
import { Link } from '@tanstack/react-router';
import type { PaginationProps } from '../types/types';
export default function Pagination({ info, page, search }: PaginationProps) {
  return (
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
  );
}
