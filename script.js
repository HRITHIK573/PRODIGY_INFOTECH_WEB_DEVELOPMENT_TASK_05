const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const weatherInfo = document.getElementById("weatherInfo");
const message = document.getElementById("message");

// Get weather details using weather codes
function getWeatherDescription(code) {

    const weatherCodes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown Weather", "🌡️"];
}


// Fetch weather using latitude and longitude
async function getWeather(latitude, longitude, city) {

    message.textContent = "Fetching weather data...";
    weatherInfo.classList.add("hidden");

    try {

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to fetch weather data");
        }

        const data = await response.json();

        const current = data.current;

        const [description, icon] =
            getWeatherDescription(current.weather_code);

        document.getElementById("cityName").textContent = city;

        document.getElementById("temperature").textContent =
            `${Math.round(current.temperature_2m)}°C`;

        document.getElementById("description").textContent =
            description;

        document.getElementById("weatherIcon").textContent = icon;

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("feelsLike").textContent =
            `${Math.round(current.apparent_temperature)}°C`;

        document.getElementById("clouds").textContent =
            `${current.cloud_cover}%`;

        weatherInfo.classList.remove("hidden");

        message.textContent = "Weather updated successfully!";

    } catch (error) {

        message.textContent =
            "Error fetching weather. Please try again.";

        console.error(error);
    }
}


// Search weather using city name
async function searchCity() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.textContent = "Searching for city...";
    weatherInfo.classList.add("hidden");

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(geoURL);

        if (!response.ok) {
            throw new Error("City search failed");
        }

        const geoData = await response.json();

        if (!geoData.results || geoData.results.length === 0) {
            message.textContent = "City not found. Try another city.";
            return;
        }

        const location = geoData.results[0];

        const cityName = location.name +
            (location.country ? ", " + location.country : "");

        await getWeather(
            location.latitude,
            location.longitude,
            cityName
        );

    } catch (error) {

        message.textContent =
            "Unable to search city. Check your internet connection.";

        console.error(error);
    }
}


// Get user's current location
function getMyLocation() {

    if (!navigator.geolocation) {
        message.textContent =
            "Geolocation is not supported by your browser.";
        return;
    }

    message.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(

        async function(position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            await getWeather(
                latitude,
                longitude,
                "My Current Location"
            );

        },

        function(error) {

            message.textContent =
                "Location access denied or unavailable. Please allow location access.";

            console.error(error);
        }
    );
}


// Button events
searchBtn.addEventListener("click", searchCity);

locationBtn.addEventListener("click", getMyLocation);

// Search when Enter is pressed
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchCity();
    }

});