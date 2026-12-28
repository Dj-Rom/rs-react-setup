import { type IProduct } from '../types/interfaces';
import { Img } from './Img';
import { FavoriteButton } from './FavoriteButton';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addItem } from '../store/cartSlice';
import styles from '../styles/Cart.module.css';

export function Cart({ product }: { product: IProduct }) {
  const dispatch = useAppDispatch();
  const inBasket = useAppSelector(
    (state) => state.cart.items.find((item) => item.id === product.id)?.quantity ?? 0,
  );

  return (
    <div className={styles.card}>
      <FavoriteButton id={product.id} />
      <Img src={product.image} alt={product.title} />
      <h3 className={styles.title}>{product.title}</h3>
      <h6 className={styles.author}>{product.author}</h6>
      <p>{product.category}</p>
      <p className={styles.description}>{product.description}</p>
      <div className={styles.priceRow}>
        <p className={styles.price}>{product.price}</p>
        <span className={styles.currency}>{product.currency}</span>
      </div>
      {inBasket > 0 && <p className={styles.inBasket}>In basket: {inBasket}</p>}
      <button className={styles.buy} type="button" onClick={() => dispatch(addItem(product.id))}>
        Buy now
      </button>
    </div>
  );
}
