import type { SavedLocation } from '../../types/weather';
import { fromCelsius } from '../../utils/temperature';
import { weatherIcon } from '../../utils/weatherCode';
import '../../styles/SavedLocations.css';

interface Props {
  locations: SavedLocation[];
  onSelect: (loc: SavedLocation) => void;
  onRefetch: (loc: SavedLocation) => void;
  onRemove: (loc: SavedLocation) => void;
}

function subtitle({ status, weather, units }: SavedLocation) {
  if (status === 'loading') return 'Updating…';
  if (!weather) return 'No data yet';
  const temp = Math.round(fromCelsius(weather.tempC, units));
  const time = new Date(weather.fetchedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${weatherIcon(weather.code)} ${temp}° · ${time}`;
}

function LocationItem({
  location,
  onSelect,
  onRefetch,
  onRemove,
}: {
  location: SavedLocation;
  onSelect: () => void;
  onRefetch: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="location-card">
      <button className="location-select" onClick={onSelect}>
        <span className="location-icon">📍</span>
        <span className="location-info">
          <strong>{location.name}</strong>
          <small>{subtitle(location)}</small>
        </span>
        <span className="unit-badge">°{location.units === 'metric' ? 'C' : 'F'}</span>
      </button>

      <div className="location-actions">
        <button
          onClick={onRefetch}
          disabled={location.status === 'loading'}
          aria-label={`Refresh weather for ${location.name}`}
        >
          ↻
        </button>
        <button onClick={onRemove} aria-label={`Remove ${location.name}`}>
          ×
        </button>
      </div>

      {location.status === 'error' && (
        <p className="location-error" role="alert">
          {location.error}
        </p>
      )}
    </li>
  );
}

export function SavedLocations({ locations, onSelect, onRefetch, onRemove }: Props) {
  return (
    <section className="saved-locations">
      <div className="saved-header">
        <div>
          <h2>Saved Locations</h2>
          <p>Your favorite cities</p>
        </div>
        <span className="location-count">{locations.length} cities</span>
      </div>

      {locations.length === 0 ? (
        <div className="empty-locations">
          <span>📍</span>
          <p>No saved locations yet</p>
        </div>
      ) : (
        <ul className="locations-list">
          {locations.map((loc) => (
            <LocationItem
              key={loc.id}
              location={loc}
              onSelect={() => onSelect(loc)}
              onRefetch={() => onRefetch(loc)}
              onRemove={() => onRemove(loc)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
