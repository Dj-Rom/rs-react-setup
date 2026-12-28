import { useAppDispatch } from '../store/hooks';
import { changeQuantity, removeItem } from '../store/cartSlice';
import type { IProduct } from '../types/interfaces';
import { TrashIcon } from './TrashIcon';
import { Img } from './Img';
import styles from '../styles/CartSummary.module.css';

interface CartItemRowProps {
  product: IProduct;
  quantity: number;
}

export function CartItemRow({ product, quantity }: CartItemRowProps) {
  const dispatch = useAppDispatch();

  return (
    <li className={styles.item}>
      <div className={styles.thumb}>
        <Img src={product.image} alt={product.title} />
      </div>
      <div className={styles.info}>
        <span className={styles.title}>{product.title}</span>
        <span className={styles.meta}>
          {product.author} · {product.price.toFixed(2)} {product.currency} each
        </span>
      </div>{' '}
      <div className={styles.controls}>
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={() => dispatch(changeQuantity({ id: product.id, quantity: quantity - 1 }))}
        >
          −
        </button>
        <span>{quantity}</span>
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={() => dispatch(changeQuantity({ id: product.id, quantity: quantity + 1 }))}
        >
          +
        </button>
      </div>
      <span className={styles.price}>
        {(product.price * quantity).toFixed(2)} {product.currency}
      </span>
      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove ${product.title}`}
        onClick={() => dispatch(removeItem(product.id))}
      >
        <TrashIcon />
      </button>
    </li>
  );
}
