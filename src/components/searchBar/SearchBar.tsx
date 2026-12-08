import { useState } from 'react';
import type { Units } from '../../types/weather';
import '../../styles/SearchBar.css';

export function SearchBar({
  onSearch,
  onUnit,
  unit,
}: {
  onSearch: (city: string) => void;
  onUnit: (unit: Units) => void;
  unit: Units;
}) {
  const [city, setCity] = useState('');

  const handleSearch = () => {
    if (!city.trim()) return;

    onSearch(city.trim());
  };

  return (
    <section className="search-section">
      <div className="search-heading">
        <h1>Weather Forecast</h1>
        <p>Find weather conditions in your favorite cities</p>
      </div>

      <div className="search-controls">
        <div className="search-input-wrapper">
          <span className="search-icon">⌕</span>

          <input
            type="text"
            placeholder="Search for a city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
          />

          {city && (
            <button className="clear-search" onClick={() => setCity('')} aria-label="Clear search">
              ×
            </button>
          )}
        </div>

        <button className="search-button" onClick={handleSearch}>
          Search
        </button>

        <select
          className="unit-select"
          value={unit}
          onChange={(e) => onUnit(e.target.value as Units)}
        >
          <option value="metric">°C Celsius</option>
          <option value="imperial">°F Fahrenheit</option>
        </select>
      </div>
    </section>
  );
}
