import { useState } from 'react';
import styles from '../styles/searchForm.module.css';
import type { SearchFormProps } from '../types/types';

export default function SearchForm({ initialValue, onSearch }: SearchFormProps) {
  const [query, setQuery] = useState(initialValue ?? '');
  const handleClear = () => {
    setQuery('');
    onSearch('');
  };
  return (
    <form
      className={styles.searchForm}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(query.trim());
      }}
    >
      <input
        type="search"
        aria-label="Search characters"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search characters..."
      />
      <button type="submit">Search</button>
      {query.length > 0 && (
        <button type="button" onClick={handleClear}>
          Clear
        </button>
      )}
    </form>
  );
}
