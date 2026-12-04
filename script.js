// Get the elements from the page
var searchForm = document.getElementById("search-form");
var searchInput = document.getElementById("search-input");
var countryContainer = document.getElementById("country-container");
var statusMessage = document.getElementById("status-message");
var resultsTitle = document.getElementById("results-title");
var resultCount = document.getElementById("result-count");

// Only ask the API for the fields we need (REST Countries allows up to 10)
var fields = "name,flags,population,capital,region,subregion,currencies,languages,area,capitalInfo";

// Show at most this many countries for one search
var maxResults = 12;

// Search REST Countries by country name
function searchCountry(countryName) {
  var searchTerm = countryName.trim();

  if (searchTerm === "") {
    statusMessage.textContent = "Please enter a country name.";
    statusMessage.className = "status-message error";
    return;
  }

  countryContainer.innerHTML = "";
  statusMessage.textContent = "Finding countries...";
  statusMessage.className = "status-message";
  resultsTitle.textContent = "Results for \"" + searchTerm + "\"";
  resultCount.textContent = "Loading...";

  var apiURL = "https://restcountries.com/v3.1/name/" + encodeURIComponent(searchTerm) + "?fields=" + fields;

  fetch(apiURL)
    .then(function (response) {
      // The API sends a 404 when no country matches the search
      if (response.status === 404) {
        return [];
      }
      if (!response.ok) {
        throw new Error("The country service could not be reached.");
      }
      return response.json();
    })
    .then(function (data) {
      if (data.length === 0) {
        statusMessage.textContent = "No countries found. Check the spelling or try another name, like India or Canada.";
        statusMessage.className = "status-message";
        resultCount.textContent = "0 countries";
        return;
      }

      // Keep only the first few results
      var countries = data.slice(0, maxResults);

      statusMessage.textContent = "";
      if (countries.length === 1) {
        resultCount.textContent = "1 country";
      } else {
        resultCount.textContent = countries.length + " countries";
      }
      display(countries);
    })
    .catch(function (error) {
      statusMessage.textContent = "Unable to load countries. Please check your internet connection and try again.";
      statusMessage.className = "status-message error";
      resultCount.textContent = "Search failed";
      console.log(error);
    });
}

// Show a few featured countries when the website opens
function loadFeaturedCountries() {
  var apiURL = "https://restcountries.com/v3.1/alpha?codes=bd,jp,br,fr,ca,eg&fields=" + fields;

  fetch(apiURL)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("The country service could not be reached.");
      }
      return response.json();
    })
    .then(function (data) {
      statusMessage.textContent = "";
      resultCount.textContent = data.length + " countries";
      display(data);
    })
    .catch(function (error) {
      statusMessage.textContent = "Unable to load countries. Please check your internet connection and try again.";
      statusMessage.className = "status-message error";
      resultCount.textContent = "Load failed";
      console.log(error);
    });
}

// Create one card for every country and add it to the page
function display(countries) {
  countryContainer.innerHTML = "";

  for (var i = 0; i < countries.length; i++) {
    var country = countries[i];

    // Card
    var card = document.createElement("article");
    card.className = "country-card";

    // Flag image
    var flag = document.createElement("img");
    flag.className = "flag";
    flag.src = country.flags.png;
    flag.alt = "Flag of " + country.name.common;
    flag.loading = "lazy";
    card.appendChild(flag);

    // Text area under the flag
    var body = document.createElement("div");
    body.className = "country-body";

    var name = document.createElement("h3");
    name.textContent = country.name.common;
    body.appendChild(name);

    var officialName = document.createElement("p");
    officialName.className = "official-name";
    officialName.textContent = country.name.official;
    body.appendChild(officialName);

    // Country information rows
    body.appendChild(createInfoRow("Population", country.population.toLocaleString()));
    body.appendChild(createInfoRow("Capital", getCapital(country)));
    body.appendChild(createInfoRow("Region", country.region || "N/A"));
    body.appendChild(createInfoRow("Subregion", country.subregion || "N/A"));
    body.appendChild(createInfoRow("Currency", getCurrency(country)));
    body.appendChild(createInfoRow("Languages", getLanguages(country)));
    body.appendChild(createInfoRow("Area", country.area.toLocaleString() + " km²"));

    // More Details button
    var button = document.createElement("button");
    button.className = "details-button";
    button.textContent = "More Details";
    body.appendChild(button);

    // Weather panel (hidden until the button is clicked)
    var weatherPanel = document.createElement("div");
    weatherPanel.className = "weather-panel";
    body.appendChild(weatherPanel);

    card.appendChild(body);
    countryContainer.appendChild(card);

    // Connect the button to this country and its weather panel
    setupDetailsButton(button, weatherPanel, country);
  }
}

// Make one row like "Capital: Dhaka"
function createInfoRow(label, value) {
  var row = document.createElement("div");
  row.className = "info-row";

  var labelSpan = document.createElement("span");
  labelSpan.className = "info-label";
  labelSpan.textContent = label;

  var valueSpan = document.createElement("span");
  valueSpan.className = "info-value";
  valueSpan.textContent = value;

  row.appendChild(labelSpan);
  row.appendChild(valueSpan);
  return row;
}

// The API gives the capital as a list, so use the first one
function getCapital(country) {
  if (country.capital && country.capital.length > 0) {
    return country.capital[0];
  }
  return "N/A";
}

// Currencies come as an object, for example { BDT: { name: "...", symbol: "৳" } }
function getCurrency(country) {
  if (!country.currencies) {
    return "N/A";
  }

  var codes = Object.keys(country.currencies);
  var list = [];

  for (var i = 0; i < codes.length; i++) {
    var currency = country.currencies[codes[i]];
    var text = currency.name;
    if (currency.symbol) {
      text = text + " (" + currency.symbol + ")";
    }
    list.push(text);
  }

  return list.join(", ");
}

// Languages come as an object, for example { ben: "Bengali" }
function getLanguages(country) {
  if (!country.languages) {
    return "N/A";
  }

  var languages = Object.values(country.languages);
  return languages.join(", ");
}

// Open or close the weather panel when the button is clicked
function setupDetailsButton(button, weatherPanel, country) {
  button.addEventListener("click", function () {
    // If it is already open, close it
    if (weatherPanel.className === "weather-panel open") {
      weatherPanel.className = "weather-panel";
      button.textContent = "More Details";
      return;
    }

    // Otherwise open it and load the weather
    weatherPanel.className = "weather-panel open";
    button.textContent = "Hide Details";
    getWeather(country, weatherPanel);
  });
}

// Get the weather for the capital city from Open-Meteo (free, no API key needed)
function getWeather(country, weatherPanel) {
  var capital = getCapital(country);

  // Use the capital's coordinates from the REST Countries data.
  // A few places have no capital coordinates, so we check first.
  var latitude = null;
  var longitude = null;

  if (country.capitalInfo && country.capitalInfo.latlng && country.capitalInfo.latlng.length === 2) {
    latitude = country.capitalInfo.latlng[0];
    longitude = country.capitalInfo.latlng[1];
  }

  if (latitude === null) {
    showWeatherMessage(weatherPanel, "Weather is not available for this country because it has no capital city coordinates.", false);
    return;
  }

  showWeatherMessage(weatherPanel, "Loading weather for " + capital + "...", false);

  var weatherURL = "https://api.open-meteo.com/v1/forecast?latitude=" + latitude +
    "&longitude=" + longitude +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code" +
    "&timezone=auto";

  fetch(weatherURL)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("The weather service could not be reached.");
      }
      return response.json();
    })
    .then(function (data) {
      displayWeather(capital, data, weatherPanel);
    })
    .catch(function (error) {
      showWeatherMessage(weatherPanel, "Unable to load the weather. Please check your internet connection and try again.", true);
      console.log(error);
    });
}

// Show the weather information inside the panel
function displayWeather(capital, data, weatherPanel) {
  var current = data.current;
  var units = data.current_units;
  var weather = getWeatherInfo(current.weather_code);

  weatherPanel.innerHTML = "";

  var title = document.createElement("p");
  title.className = "weather-title";
  title.textContent = "Current weather in " + capital;
  weatherPanel.appendChild(title);

  // Big temperature with icon and description
  var main = document.createElement("div");
  main.className = "weather-main";

  var icon = document.createElement("span");
  icon.className = "weather-icon";
  icon.textContent = weather.icon;
  main.appendChild(icon);

  var temperatureBox = document.createElement("div");

  var temperature = document.createElement("div");
  temperature.className = "weather-temp";
  temperature.textContent = current.temperature_2m + units.temperature_2m;
  temperatureBox.appendChild(temperature);

  var description = document.createElement("div");
  description.className = "weather-text";
  description.textContent = weather.text;
  temperatureBox.appendChild(description);

  main.appendChild(temperatureBox);
  weatherPanel.appendChild(main);

  // Three small boxes: feels like, humidity and wind
  var details = document.createElement("div");
  details.className = "weather-details";
  details.appendChild(createWeatherItem("Feels like", current.apparent_temperature + units.apparent_temperature));
  details.appendChild(createWeatherItem("Humidity", current.relative_humidity_2m + units.relative_humidity_2m));
  details.appendChild(createWeatherItem("Wind", current.wind_speed_10m + " " + units.wind_speed_10m));
  weatherPanel.appendChild(details);
}

// Make one small weather box like "Humidity 70%"
function createWeatherItem(label, value) {
  var item = document.createElement("div");
  item.className = "weather-item";
  item.textContent = label;

  var strong = document.createElement("strong");
  strong.textContent = value;
  item.appendChild(strong);

  return item;
}

// Show a simple message (loading or error) inside the weather panel
function showWeatherMessage(weatherPanel, message, isError) {
  weatherPanel.innerHTML = "";

  var text = document.createElement("p");
  text.className = isError ? "weather-message error" : "weather-message";
  text.textContent = message;
  weatherPanel.appendChild(text);
}

// Turn Open-Meteo's weather code into an icon and a short description
function getWeatherInfo(code) {
  if (code === 0) {
    return { icon: "☀️", text: "Clear sky" };
  }
  if (code === 1 || code === 2) {
    return { icon: "🌤️", text: "Partly cloudy" };
  }
  if (code === 3) {
    return { icon: "☁️", text: "Overcast" };
  }
  if (code === 45 || code === 48) {
    return { icon: "🌫️", text: "Fog" };
  }
  if (code >= 51 && code <= 57) {
    return { icon: "🌦️", text: "Drizzle" };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { icon: "🌧️", text: "Rain" };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { icon: "❄️", text: "Snow" };
  }
  if (code >= 95) {
    return { icon: "⛈️", text: "Thunderstorm" };
  }
  return { icon: "🌡️", text: "Unknown conditions" };
}

// Run a search when the form is submitted
searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  searchCountry(searchInput.value);
});

// Show featured countries when the website opens
loadFeaturedCountries();
