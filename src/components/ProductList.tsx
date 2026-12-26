import { Cart } from './Cart';
import styles from '../styles/ProductList.module.css';
import { useAppSelector } from '../store/hooks';
import { selectFilteredProducts } from '../store/selectors';

export function ProductList() {
  const products = useAppSelector(selectFilteredProducts);
  if (products.length === 0) {
    return <p className={styles.empty}>No products yet.</p>;
  }

  return (
    <div className={styles.list}>
      {products.map((product) => (
        <Cart key={product.id} product={product} />
      ))}
    </div>
  );
}
