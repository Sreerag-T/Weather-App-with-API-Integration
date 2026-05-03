const apiKey = "55701e575582480cadb152627260305";

let isCelsius = true;
// let currentTemp = 0;

// ELEMENTS
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const toggleBtn = document.getElementById("toggleTemp");

// EVENTS
searchBtn.addEventListener("click", () => {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return showError("Enter city name");
  getWeather(city);
});

locationBtn.addEventListener("click", getLocationWeather);
toggleBtn.addEventListener("click", toggleTemp);

// FETCH WEATHER
async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${city}`
    );

    if (!res.ok) throw new Error("City not found");

    const data = await res.json();

    currentTemp = data.current.temp_c;
    displayWeather(data);
    saveCity(city);
    getForecast(city);

  } catch (err) {
    showError(err.message);
  }
}

// CURRENT LOCATION
function getLocationWeather() {
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords;

    const res = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${latitude},${longitude}`
    );

    const data = await res.json();

    currentTemp = data.current.temp_c;
    displayWeather(data);
  });
}

// DISPLAY WEATHER
function displayWeather(data) {
  const card = document.getElementById("weatherCard");
  card.classList.remove("hidden");

  let temp = isCelsius
    ? currentTemp
    : (currentTemp * 9/5) + 32;

  card.innerHTML = `
    <h2>${data.location.name}</h2>
    <img src="${data.current.condition.icon}" />
    <p>🌡 Temp: ${temp.toFixed(1)}°${isCelsius ? "C" : "F"}</p>
    <p>💧 Humidity: ${data.current.humidity}%</p>
    <p>🌬 Wind: ${data.current.wind_kph} km/h</p>
    <p>${data.current.condition.text}</p>
  `;

  if (currentTemp > 40) showPopup("🔥 Extreme Heat!");

  changeBackground(data.current.condition.text);
}

// FORECAST (3 days free)
async function getForecast(city) {
  const res = await fetch(
    `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=5`
  );

  const data = await res.json();
  displayForecast(data);
}

function displayForecast(data) {
  const div = document.getElementById("forecast");
  div.innerHTML = "";

  data.forecast.forecastday.forEach(day => {
    const el = document.createElement("div");

    el.innerHTML = `
      <p>${day.date}</p>
      <img src="${day.day.condition.icon}" />
      <p>🌡 ${day.day.avgtemp_c}°C</p>
      <p>💧 ${day.day.avghumidity}%</p>
      <p>🌬 ${day.day.maxwind_kph} km/h</p>
    `;

    div.appendChild(el);
  });
}

// TOGGLE TEMP
function toggleTemp() {
  isCelsius = !isCelsius;
  document.getElementById("searchBtn").click();
}

// ERROR
function showError(msg) {
  const error = document.getElementById("error");
  error.innerText = msg;
  error.style.color = "red";
}
function showLoader() {
  document.getElementById("loader").classList.remove("hidden");
}

function hideLoader() {
  document.getElementById("loader").classList.add("hidden");
}

// POPUP
function showPopup(msg) {
  const popup = document.getElementById("popup");
  popup.innerText = msg;
  popup.classList.remove("hidden");

  setTimeout(() => popup.classList.add("hidden"), 3000);
}

// BACKGROUND
function changeBackground(cond) {
  cond = cond.toLowerCase();

  if (cond.includes("rain")) {
    document.body.className = "rainy";
  } 
  else if (cond.includes("cloud")) {
    document.body.className = "cloudy";
  } 
  else if (cond.includes("clear") || cond.includes("sunny")) {
    document.body.className = "sunny";
  } 
  else {
    document.body.className = "night";
  }
}

// LOCAL STORAGE (same as before)
function saveCity(city) {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];

  if (!cities.includes(city)) {
    cities.push(city);
    localStorage.setItem("cities", JSON.stringify(cities));
  }

  updateDropdown();
}

function updateDropdown() {
  const dropdown = document.getElementById("recentCities");
  const cities = JSON.parse(localStorage.getItem("cities")) || [];

  if (cities.length === 0) return;

  dropdown.classList.remove("hidden");
  dropdown.innerHTML = "<option>Select City</option>";

  cities.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    dropdown.appendChild(opt);
  });
}

document.getElementById("recentCities")
  .addEventListener("change", (e) => {
    getWeather(e.target.value);
  });

updateDropdown();