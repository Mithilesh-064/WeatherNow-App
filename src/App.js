import React, { useState, useEffect } from "react";
import "./index.css";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // <-- REPLACE this with your API key (or paste your key here for testing)
  const apiKey =  "ca125e05b3a8dac5f9f5cc2243608e11";

  const changeBackground = (condition) => {
    // reset to default first
    document.body.className = "default-bg";
    if (!condition) return;

    const c = condition.toLowerCase();
    if (c.includes("clear")) document.body.className = "clear-bg";
    else if (c.includes("cloud")) document.body.className = "clouds-bg";
    else if (c.includes("rain") || c.includes("drizzle")) document.body.className = "rain-bg";
    else if (c.includes("snow")) document.body.className = "snow-bg";
    else if (c.includes("thunder")) document.body.className = "thunderstorm-bg";
    else if (c.includes("mist") || c.includes("fog") || c.includes("haze")) document.body.className = "mist-bg";
  };

  const handleApiResponse = (data) => {
    // helpful console message for debugging
    console.log("OpenWeatherMap response:", data);
    if (Number(data.cod) === 200) {
      setWeather(data);
      changeBackground(data.weather[0].main);
      setError("");
      return true;
    } else if (Number(data.cod) === 401) {
      setError("⚠️ Weather service not available. Check API key.");
      setWeather(null);
      changeBackground(null);
      return false;
    } else {
      setError("❌ Sorry! Please enter the correct city.");
      setWeather(null);
      changeBackground(null);
      return false;
    }
  };

  const fetchWeather = async () => {
    if (!city) {
      setError("⚠️ Please enter a city name first!");
      setWeather(null);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
      );
      const data = await res.json();
      handleApiResponse(data);
    } catch (err) {
      console.error(err);
      setError("❌ Failed to fetch weather data. Try again later.");
      setWeather(null);
      changeBackground(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByLocation = async (lat, lon) => {
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      );
      const data = await res.json();
      handleApiResponse(data);
    } catch (err) {
      console.error(err);
      setError("❌ Failed to fetch weather data. Try again later.");
      changeBackground(null);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch using Geolocation on first load
  useEffect(() => {
    changeBackground(null);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords || {};
          if (latitude && longitude) {
            fetchWeatherByLocation(latitude, longitude);
          } else {
            setError("❌ Could not get your location coordinates.");
          }
        },
        (err) => {
          console.warn("Geolocation denied or failed:", err);
          setError(""); // don't spam user; leave empty to allow manual search
        }
      );
    } else {
      setError("❌ Geolocation not supported in your browser.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // helper to trigger geo again
  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("❌ Geolocation not supported in your browser.");
      return;
    }
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords || {};
        if (latitude && longitude) fetchWeatherByLocation(latitude, longitude);
        else setError("❌ Could not get your location coordinates.");
      },
      (err) => setError("❌ Location access denied. Please allow location and try again.")
    );
  };

  return (
    <div className="app-container">
      <div className="card">
        <h1>🌤 Weather App</h1>

        <div className="controls">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") fetchWeather(); }}
            placeholder="Enter city name (e.g. Chennai)"
            aria-label="City name"
          />
          <button onClick={fetchWeather}>Search</button>
          <button className="secondary" onClick={useMyLocation}>Use my location</button>
        </div>

        {loading && <div className="loading">Loading…</div>}
        {error && <div className="error-message">{error}</div>}

        {weather && (
          <div className="weather-card" role="region" aria-live="polite">
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
            />
            <h2>{weather.name}, {weather.sys?.country}</h2>
            <p style={{fontSize: 20, fontWeight: 700}}>{Math.round(weather.main.temp)}°C</p>
            <p>Feels like: {Math.round(weather.main.feels_like)}°C</p>
            <p>☁ {weather.weather[0].description}</p>
            <p>💧 Humidity: {weather.main.humidity}% • 🌬 Wind: {weather.wind.speed} m/s</p>
          </div>
        )}
      </div>
    </div>
  );
}
