import { useState } from 'react';
import styles from '../styles/Img.module.css';
import type { IImgProps } from '../types/interfaces';

export function Img({ src, alt, fallbackSrc = '/images/placeholder.jpeg', className }: IImgProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  if (prevSrc !== src) {
    setPrevSrc(src);
    setLoaded(false);
    setFailed(false);
  }

  const displaySrc = failed ? fallbackSrc : src;

  const handleError = () => {
    if (failed) {
      setLoaded(true);
    } else {
      setFailed(true);
    }
  };

  return (
    <div className={`${styles.imgWrapper} ${className ?? ''}`}>
      {!loaded && <output className={styles.imgSpinner} aria-label="Loading" />}
      <img
        src={displaySrc}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={styles.imgPicture}
        style={{ opacity: loaded ? 1 : 0 }}
      />
    </div>
  );
}
