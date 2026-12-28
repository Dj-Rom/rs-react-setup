import { useTheme } from '../context/ThemeContext';
import styles from '../styles/ThemeSwitcher.module.css';

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === 'dark'}
      aria-label="Dark theme"
      className={styles.track}
      onClick={toggleTheme}
    >
      <span className={styles.knob} />
    </button>
  );
}
