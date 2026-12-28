import { selectCategory, setCategory } from '../store/filtersSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import styles from '../styles/SelectCategory.module.css';

export function SelectCategory() {
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.products.items);
  const categories = [...new Set(products.map((p) => p.category))];
  const category = useAppSelector(selectCategory);
  return (
    <select
      className={styles.select}
      aria-label="Category"
      value={category ?? ''}
      onChange={(e) => dispatch(setCategory(e.target.value || null))}
    >
      <option value="">All categories</option>
      {categories.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}
