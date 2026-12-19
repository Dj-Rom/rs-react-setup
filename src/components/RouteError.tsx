import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import styles from '../styles/routeError.module.css';

export default function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  const handleRetry = () => {
    reset();
    void router.invalidate();
  };

  const message = error instanceof Error ? error.message : String(error);

  return (
    <div role="alert" className={styles.error}>
      <h2 className={styles.title}>Something went wrong</h2>
      <p className={styles.message}>{message}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={handleRetry}>
          Retry
        </button>
        <Link to="/characters" search={{ page: 1 }} className={styles.button}>
          Back to catalog
        </Link>
      </div>
    </div>
  );
}
