import { useAppSelector } from '../store/hooks';
import { selectCartDetailed, selectCartTotal } from '../store/selectors';
import { CartItemRow } from './CartItemRow';
import styles from '../styles/CartSummary.module.css';

export function CartSummary() {
  const items = useAppSelector(selectCartDetailed);
  const total = useAppSelector(selectCartTotal);

  if (items.length === 0) {
    return <p className={styles.empty}>Your basket is empty.</p>;
  }

  return (
    <div className={styles.summary}>
      <ul className={styles.list}>
        {items.map(({ product, quantity }) => (
          <CartItemRow key={product.id} product={product} quantity={quantity} />
        ))}
      </ul>
      <div className={styles.total}>Total: {total.toFixed(2)} GBP</div>
    </div>
  );
}
