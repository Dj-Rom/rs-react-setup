import '../../styles/Loader.css';

export function Loader() {
  return (
    <div className="loader-container">
      <div className="weather-loader">
        <div className="sun">
          <div className="sun-core"></div>
          <div className="sun-rays"></div>
        </div>

        <div className="cloud cloud-one"></div>
        <div className="cloud cloud-two"></div>
      </div>

      <h3>Loading weather...</h3>
      <p>Getting the latest forecast for you</p>
    </div>
  );
}
