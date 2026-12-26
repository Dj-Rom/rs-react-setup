import { BasketIcon } from './BasketIcon';
import { FilterFavorite } from './FilterFavorite';
import { SelectCategory } from './SelectCategory';
import styles from '../styles/Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.controls}>
        <SelectCategory />
        <FilterFavorite />
      </div>
      <BasketIcon />
    </header>
  );
}
