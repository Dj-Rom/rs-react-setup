import { createFileRoute, Link } from '@tanstack/react-router';
import styles from '../styles/Basket.module.css';
import { CartSummary } from '../components/CartSummary';

export const Route = createFileRoute('/basket')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <section>
      <header className={styles.headerBasket}>
        <Link to="/">Back to store</Link>
      </header>
      <CartSummary />
    </section>
  );
}
