import { useState } from 'react';
import styles from '../styles/thumb.module.css';

export default function Thumb({ src }: { src: string }) {
  const [loading, setLoading] = useState(true);

  return (
    <span className={styles.wrapper}>
      {loading && <span className={styles.spinner} />}
      <img
        className={styles.image}
        src={src}
        alt=""
        onLoad={() => setLoading(false)}
        onError={() => setLoading(false)}
      />
    </span>
  );
}
