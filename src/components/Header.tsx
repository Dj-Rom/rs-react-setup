import { BasketIcon } from './BasketIcon';
import { FilterFavorite } from './FilterFavorite';
import { SelectCategory } from './SelectCategory';
import styles from '../styles/Header.module.css';
import { ThemeSwitcher } from './ThemeSwitcher';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.controls}>
        <SelectCategory />
        <FilterFavorite />
      </div>
      <div className={styles.actions}>
        <ThemeSwitcher />
        <BasketIcon />
      </div>
    </header>
  );
}
