const form = document.querySelector("#city-form");
const cityInput = document.querySelector("#city-input");
const locationButton = document.querySelector("#location-button");
const statusMessage = document.querySelector("#status");
const loader = document.querySelector("#loader");
const results = document.querySelector("#weather-results");

const weatherConditions = [
  { codes: [0], label: "Clear sky", icon: "☀" },
  { codes: [1], label: "Mainly clear", icon: "🌤" },
  { codes: [2], label: "Partly cloudy", icon: "⛅" },
  { codes: [3], label: "Overcast", icon: "☁" },
  { codes: [45, 48], label: "Fog", icon: "🌫" },
  { codes: [51, 53, 55, 56, 57], label: "Drizzle", icon: "🌦" },
  { codes: [61, 63, 65, 66, 67], label: "Rain", icon: "🌧" },
  { codes: [71, 73, 75, 77], label: "Snow", icon: "🌨" },
  { codes: [80, 81, 82], label: "Rain showers", icon: "🌦" },
  { codes: [85, 86], label: "Snow showers", icon: "🌨" },
  { codes: [95, 96, 99], label: "Thunderstorm", icon: "⛈" }
];

function getCondition(code) {
  return weatherConditions.find((condition) => condition.codes.includes(code)) || { label: "Conditions unavailable", icon: "☁" };
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function setLoading(isLoading) {
  loader.hidden = !isLoading;
  form.querySelector("button").disabled = isLoading;
  locationButton.disabled = isLoading;
}

async function geocodeCity(name) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({ name, count: "1", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("The location service is temporarily unavailable. Please try again.");
  const data = await response.json();
  const place = data.results?.[0];
  if (!place) throw new Error(`We couldn't find “${name}”. Check the spelling and try again.`);
  return place;
}

async function loadWeather(latitude, longitude, placeName, detail) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "6"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather data could not be loaded. Please try again in a moment.");
  const data = await response.json();
  if (!data.current || !data.daily) throw new Error("Weather data was incomplete. Try another location.");
  renderWeather(data, placeName, detail);
  results.hidden = false;
  setStatus("");
}

function renderWeather(data, placeName, detail) {
  const current = data.current;
  const condition = getCondition(current.weather_code);
  document.querySelector("#place-name").textContent = placeName;
  document.querySelector("#place-detail").textContent = detail;
  document.querySelector("#condition").textContent = condition.label;
  document.querySelector("#current-icon").textContent = condition.icon;
  document.querySelector("#temperature").textContent = Math.round(current.temperature_2m);
  document.querySelector("#feels-like").textContent = Math.round(current.apparent_temperature);
  document.querySelector("#humidity").textContent = Math.round(current.relative_humidity_2m);
  document.querySelector("#wind-speed").textContent = Math.round(current.wind_speed_10m);
  document.querySelector("#timezone").textContent = data.timezone || "";

  const forecastGrid = document.querySelector("#forecast-grid");
  forecastGrid.replaceChildren();
  data.daily.time.slice(1, 6).forEach((date, index) => {
    const day = new Date(`${date}T12:00:00`);
    const dailyCondition = getCondition(data.daily.weather_code[index + 1]);
    const card = document.createElement("article");
    card.className = "forecast-card";
    card.innerHTML = `
      <span class="forecast-day">${new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(day)}</span>
      <span class="forecast-icon" aria-hidden="true">${dailyCondition.icon}</span>
      <span class="forecast-condition">${dailyCondition.label}</span>
      <span class="forecast-temperatures"><span>${Math.round(data.daily.temperature_2m_max[index + 1])}°</span><span class="forecast-low">${Math.round(data.daily.temperature_2m_min[index + 1])}°</span></span>
    `;
    forecastGrid.append(card);
  });
}

async function searchCity(name) {
  const city = name.trim();
  if (!city) {
    setStatus("Enter a city name to search.", true);
    return;
  }
  setLoading(true);
  results.hidden = true;
  setStatus(`Finding weather for ${city}…`);
  try {
    const place = await geocodeCity(city);
    const locality = [place.admin1, place.country].filter(Boolean).join(", ");
    await loadWeather(place.latitude, place.longitude, place.name, locality);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Something went wrong. Please try again.", true);
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchCity(cityInput.value);
});

locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Location access is not supported by this browser. Search for a city instead.", true);
    return;
  }
  setLoading(true);
  results.hidden = true;
  setStatus("Requesting your location…");
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    try {
      await loadWeather(coords.latitude, coords.longitude, "Your current location", "Weather near your device");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Weather could not be loaded for your location.", true);
    } finally {
      setLoading(false);
    }
  }, (error) => {
    setLoading(false);
    const message = error.code === error.PERMISSION_DENIED
      ? "Location permission was denied. Search for a city instead."
      : "We couldn't get your location. Check your device settings or search for a city.";
    setStatus(message, true);
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
});
