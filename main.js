const latitude = document.querySelector(".latitude");
const longitude = document.querySelector(".longitude");
const windSpeed = document.querySelector(".wind-speed");
const temperature = document.querySelector(".tempr");
const theDate = document.querySelector(".date");
const hour = document.querySelector(".hour");
const day = document.querySelector(".day");
const search = document.querySelector(".search");
const cityInput = document.querySelector(".city-input");
const locationnnn = document.querySelector(".location");
const weather = document.querySelectorAll(".weather");
const weatherIcon = document.querySelectorAll(".weather-icon");
const tempToggleButton = document.querySelector(".toggle-btn");
const loading = document.querySelector(".loading");
const recentSearches = document.querySelector(".recent-searches");

//save recently searched cities in local storeage
let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];

let currentCelsiusTemp;
let isFahrenheit = false;

//button to seaarch for city
search.addEventListener("click", () => {
  const cityName = cityInput.value;
  if (cityName) {
    getWeatherData(cityName);
  }
  cityInput.value = "";
});

//every weather state has a unique code
const weatherCodes = {
  0: { name: "Sunny", icon: "fas fa-sun" },
  1: { name: "Mostly Clear", icon: "fas fa-cloud-sun" },
  2: { name: "Partly Cloudy", icon: "fas fa-cloud" },
  3: { name: "Cloudy", icon: "fas fa-cloud" },
  45: { name: "Fog", icon: "fas fa-smog" },
  48: { name: "Depositing Rime Fog", icon: "fas fa-smog" },
  51: { name: "Light Drizzle", icon: "fas fa-cloud-showers-heavy" },
  53: { name: "Moderate Drizzle", icon: "fas fa-cloud-showers-heavy" },
  55: { name: "Dense Drizzle", icon: "fas fa-cloud-showers-heavy" },
  61: { name: "Slight Rain", icon: "fas fa-cloud-showers-heavy" },
  63: { name: "Moderate Rain", icon: "fas fa-cloud-showers-heavy" },
  65: { name: "Heavy Rain", icon: "fas fa-cloud-showers-heavy" },
  71: { name: "Slight Snow", icon: "fas fa-snowflake" },
  73: { name: "Moderate Snow", icon: "fas fa-snowflake" },
  75: { name: "Heavy Snow", icon: "fas fa-snowflake" },
  80: { name: "Slight Showers", icon: "fas fa-cloud-sun-rain" },
  81: { name: "Moderate Showers", icon: "fas fa-cloud-sun-rain" },
  82: { name: "Violent Showers", icon: "fas fa-cloud-sun-rain" },
  95: { name: "Thunderstorm", icon: "fas fa-bolt" },
  96: { name: "Thunderstorm with Hail", icon: "fas fa-bolt" },
};

//fetch two apis
Promise.all([
  //this one for weather info
  fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=30.05&longitude=31.25&current_weather=true&temperature_unit=celsius"
  ).then((respone) => {
    if (!respone.ok) {
      throw new Error("errorr" + respone.status);
    }
    return respone.json();
  }),
  //this for the location
  fetch(
    "https://geocoding-api.open-meteo.com/v1/search?name=Cairo&count=1&language=en"
  ).then((respone) => {
    if (!respone.ok) {
      throw new Error("errorr" + respone.status);
    }
    return respone.json();
  }),
]).then(([data1, data2]) => {
  //showing the initial data
  latitude.textContent = data1.latitude;
  longitude.textContent = data1.longitude;
  temperature.textContent = data1.current_weather.temperature + "°C";
  currentCelsiusTemp = data1.current_weather.temperature;
  windSpeed.textContent = data1.current_weather.windspeed + " km/h";

  weather.forEach((item) => {
    item.textContent = weatherCodes[data1.current_weather.weathercode].name;
  });
  weatherIcon.forEach((item) => {
    item.className =
      "weather-icon " + weatherCodes[data1.current_weather.weathercode].icon;
  });

  const dateTime = data1.current_weather.time;
  //splitting time and date
  const [date, time] = dateTime.split("T");

  const d = new Date(date);

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const dayName = days[d.getDay()];

  theDate.textContent = date;
  hour.textContent = time;
  day.textContent = dayName;
  //getting the name of the city
  locationnnn.textContent = data2.results[0].admin1;
});

//search for the city and getting its data
const getWeatherData = async (city) => {
  try {
    //show loading
    loading.style.display = "flex";
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
    );
    const geoData = await geoResponse.json();

    if (geoData.results && geoData.results.length > 0) {
      //showing data of the searched city
      const lat = geoData.results[0].latitude;
      const lon = geoData.results[0].longitude;
      const city = geoData.results[0].admin1;
      latitude.textContent = lat;
      longitude.textContent = lon;
      //getting the lat and lon of the searched city
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`
      );
      const weatherData = await weatherResponse.json();

      locationnnn.textContent = city;
      temperature.textContent = weatherData.current_weather.temperature + "°C";
      windSpeed.textContent = weatherData.current_weather.windspeed + " km/h";

      weather.forEach((item) => {
        item.textContent =
          weatherCodes[weatherData.current_weather.weathercode].name;
      });

      weatherIcon.forEach((item) => {
        item.className =
          "weather-icon " +
          weatherCodes[weatherData.current_weather.weathercode].icon;
      });
      //store the temp as celsius
      currentCelsiusTemp = weatherData.current_weather.temperature;

      //add the searched city to the list
      addToRecent(geoData.results[0].name);
    } else {
      //if city not found
      locationnnn.textContent = "city not found";
      latitude.textContent = 0;
      longitude.textContent = 0;
      temperature.textContent = "-- °C";
      currentCelsiusTemp = 0;
      windSpeed.textContent = 0;

      weather.forEach((item) => {
        item.textContent = "";
      });

      weatherIcon.forEach((item) => {
        item.className = "";
      });
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  } finally {
    loading.style.display = "none";
  }
};

//toggle between fahrenheit and celsius
tempToggleButton.addEventListener("click", () => {
  if (currentCelsiusTemp === undefined) return;

  if (isFahrenheit) {
    temperature.textContent = currentCelsiusTemp + "°C";
    tempToggleButton.textContent = "Show in °F";
    isFahrenheit = false;
  } else {
    const fahrenheitTemp = (currentCelsiusTemp * 9) / 5 + 32;
    temperature.textContent = fahrenheitTemp.toFixed(1) + "°F";
    tempToggleButton.textContent = "Show in °C";
    isFahrenheit = true;
  }
});

//show latest search
const renderRecent = () => {
  recentSearches.innerHTML = "";
  recentCities.forEach((city) => {
    const li = document.createElement("li");
    li.textContent = city;
    li.classList.add("city-item");
    li.addEventListener("click", () => getWeatherData(city));
    recentSearches.appendChild(li);
  });
};

//add to recent search list
const addToRecent = (city) => {
  if (!recentCities.includes(city)) {
    recentCities.unshift(city);
    if (recentCities.length > 5) recentCities.pop();
  }
  localStorage.setItem("recentCities", JSON.stringify(recentCities));
  renderRecent();
};
renderRecent();
