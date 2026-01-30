const API_KEY = "f0e4fa195b9fabc26c2dff48a1b76267";

// DOM elements
const cityEl = document.getElementById("city");
const tempEl = document.getElementById("temp");
const conditionEl = document.getElementById("condition");
const pressureEl = document.getElementById("pressure");
const hourlyBox = document.getElementById("hourly");
const fiveDayBox = document.getElementById("fiveDay");
const body = document.getElementById("body");
const errorMsg = document.getElementById("errorMsg");

let isCelsius = true;

// weather icons
const icons = {
  Clear: "https://cdn-icons-png.flaticon.com/512/869/869869.png",
  Clouds: "https://cdn-icons-png.flaticon.com/512/414/414825.png",
  Rain: "https://cdn-icons-png.flaticon.com/512/1163/1163657.png",
  Thunderstorm: "https://cdn-icons-png.flaticon.com/512/1146/1146869.png",
  Drizzle: "https://cdn-icons-png.flaticon.com/512/1163/1163624.png",
  Snow: "https://cdn-icons-png.flaticon.com/512/642/642102.png",
  Mist: "https://cdn-icons-png.flaticon.com/512/4005/4005901.png"
};

// utility
function showError(msg) {
  errorMsg.innerText = msg;
  setTimeout(() => errorMsg.innerText = "", 3000);
}

// city search
function getWeather() {
  const city = document.getElementById("inputCity").value.trim();

  if (city === "") {
    showError("Please enter a city name");
    return;
  }

  fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
  )
    .then(res => res.json())
    .then(data => {
      if (data.cod !== 200) {
        showError("City not found");
        return;
      }
      showCurrent(data);
      getForecast(data.coord.lat, data.coord.lon);
    })
    .catch(() => {
      showError("Unable to fetch weather data");
    });
}

// location weather
function getLocation() {
  if (!navigator.geolocation) {
    showError("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;

    fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    )
      .then(res => res.json())
      .then(data => {
        showCurrent(data);
        getForecast(latitude, longitude);
      });
  });
}

// current weather
function showCurrent(data) {
  cityEl.innerText = data.name;
  tempEl.innerText = Math.round(data.main.temp) + "°C";
  conditionEl.innerText = data.weather[0].main;
  pressureEl.innerText = data.main.pressure + " hPa";

  const type = data.weather[0].main;
  document.getElementById("mainIcon").src =
    icons[type] || icons.Clouds;

  updateBackground(type);
  saveHistory(data.name);

  if (data.main.temp > 40) {
    showError("⚠ Extreme heat alert!");
  }
}

// forecast
function getForecast(lat, lon) {
  fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
  )
    .then(res => res.json())
    .then(data => {
      showHourly(data.list);
      showFiveDay(data.list);
    });
}

// hourly
function showHourly(list) {
  hourlyBox.innerHTML = "";

  for (let i = 0; i < 5; i++) {
    const h = list[i];
    const time = h.dt_txt.split(" ")[1].slice(0, 5);
    const type = h.weather[0].main;

    hourlyBox.innerHTML += `
      <div class="hour-card">
        <p>${time}</p>
        <h3>${Math.round(h.main.temp)}°</h3>
        <img src="${icons[type] || icons.Clouds}">
      </div>
    `;
  }
}

// five day
function showFiveDay(list) {
  fiveDayBox.innerHTML = "";

  for (let i = 0; i < list.length; i += 8) {
    const d = list[i];
    const day = new Date(d.dt_txt)
      .toLocaleDateString("en", { weekday: "short" });

    const type = d.weather[0].main;

    fiveDayBox.innerHTML += `
      <div class="day-card">
        <p>${day}</p>
        <img src="${icons[type] || icons.Clouds}">
        <p>${Math.round(d.main.temp)}°</p>
      </div>
    `;
  }
}

// background
function updateBackground(type) {
  body.className = "page";

  if (type.includes("Rain")) body.classList.add("rain");
  else if (type.includes("Clear")) body.classList.add("sunny");
  else body.classList.add("cloudy");
}

// toggle
function toggleTemp() {
  let val = parseInt(tempEl.innerText);

  if (isCelsius) {
    tempEl.innerText = Math.round((val * 9) / 5 + 32) + "°F";
    isCelsius = false;
  } else {
    tempEl.innerText = Math.round(((val - 32) * 5) / 9) + "°C";
    isCelsius = true;
  }
}

// history
function saveHistory(city) {
  let history = JSON.parse(localStorage.getItem("history")) || [];

  if (!history.includes(city)) history.unshift(city);

  history = history.slice(0, 5);
  localStorage.setItem("history", JSON.stringify(history));
  loadHistory();
}

function loadHistory() {
  const select = document.getElementById("history");
  select.innerHTML = `<option value="">Recent searches</option>`;

  const history = JSON.parse(localStorage.getItem("history")) || [];

  history.forEach(city => {
    select.innerHTML += `<option>${city}</option>`;
  });
}

function selectHistory() {
  const city = document.getElementById("history").value;
  if (city) {
    document.getElementById("inputCity").value = city;
    getWeather();
  }
}

loadHistory();