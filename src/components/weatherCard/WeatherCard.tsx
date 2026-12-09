import type { Units, WeatherResponse } from '../../types/weather';
import '../../styles/WeatherCard.css';

const UNIT_LABELS = {
  metric: { wind: 'km/h', precip: 'mm', snow: 'cm' },
  imperial: { wind: 'mph', precip: 'in', snow: 'in' },
} as const;

function WeatherDetails({ current, unit }: { current: WeatherResponse['current']; unit: Units }) {
  const u = UNIT_LABELS[unit];
  const details = [
    { label: 'Feels like', value: `${current.apparent_temperature}°`, icon: '🌡️' },
    { label: 'Humidity', value: `${current.relative_humidity_2m}%`, icon: '💧' },
    { label: 'Precipitation', value: `${current.precipitation} ${u.precip}`, icon: '🌧️' },
    { label: 'Rain', value: `${current.rain} ${u.precip}`, icon: '☔' },
    { label: 'Showers', value: `${current.showers} ${u.precip}`, icon: '🌦️' },
    { label: 'Snowfall', value: `${current.snowfall} ${u.snow}`, icon: '❄️' },
  ];

  return (
    <>
      <div className="weather-details">
        {details.map((detail) => (
          <div className="weather-detail" key={detail.label}>
            <span className="detail-icon">{detail.icon}</span>
            <div>
              <p className="detail-label">{detail.label}</p>
              <p className="detail-value">{detail.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="weather-wind">
        <span>💨</span>
        <p>
          Wind speed:{' '}
          <strong>
            {current.wind_speed_10m} {u.wind}
          </strong>
        </p>
      </div>
    </>
  );
}

export function WeatherCard({
  weather,
  unit = 'metric',
  compact = false,
}: {
  weather: WeatherResponse;
  unit?: Units;
  compact?: boolean;
}) {
  const { current } = weather;

  if (compact) {
    return (
      <section className="weather-card weather-card--compact">
        <WeatherDetails current={current} unit={unit} />
      </section>
    );
  }

  return (
    <section className="weather-card">
      <div className="weather-card-header">
        <div>
          <h2>
            {weather.city}, {weather.country}
          </h2>
          <p className="weather-time">{new Date(current.time).toLocaleString()}</p>
        </div>
        <span className="day-status">{current.is_day ? '☀️ Daytime' : '🌙 Night'}</span>
      </div>

      <div className="weather-main">
        <div className="temperature">{Math.round(current.temperature_2m)}°</div>
        <p>Current temperature</p>
      </div>

      <WeatherDetails current={current} unit={unit} />
    </section>
  );
}
