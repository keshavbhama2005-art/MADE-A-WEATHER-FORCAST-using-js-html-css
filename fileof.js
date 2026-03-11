// Weather code map from file.json
const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Light rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Light snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Light rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Light snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with light hail",
    99: "Thunderstorm with heavy hail"
};

let details = document.querySelector('.details');
let form = document.querySelector('form');
let input = document.getElementById('city');
let historyArea = document.getElementById('history');
let his = JSON.parse(localStorage.getItem('history')) || [];
let hisCities = [];

function populateHistory() {
    historyArea.innerHTML = '';
    hisCities = [];
    his.forEach(city => {
        let cityP = document.createElement('p');
        cityP.textContent = city;
        historyArea.appendChild(cityP);
        hisCities.push(cityP);
    });
}

const historySearch = () => {
    hisCities.forEach(city => {
        city.addEventListener('click', e => {
            let cityName = e.target.textContent;
            details.innerHTML = 'Loading...';
            getWeatherDetails(cityName);
            console.log('clicked', e.target.textContent);
        });
    });
};

populateHistory();
historySearch();

async function getCityName(cityName = 'Delhi') {
    try {
        let name = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1`);
        let response = await name.json();
        let result = response.results[0];
        let latitude = result.latitude;
        let longitude = result.longitude;
        let city = result.name;
        console.log(result.name, result.latitude, result.longitude);
        return { latitude, longitude, city };
    } catch (error) {
        console.log(error);
    }
}

async function getWeatherDetails(cityName = 'Delhi') {
    try {
        let { latitude, longitude, city } = await getCityName(cityName);
        console.log(city);
        let url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,relativehumidity_2m,weathercode&current_weather=true&timezone=auto`;
        console.log(url);
        let weatherObject = await fetch(url);
        let response = await weatherObject.json();

        // Use local weatherCodes instead of extra fetch
        let currentWeather = response.current_weather;
        let temperature = currentWeather.temperature;
        let temperatureUnit = '°C';
        let weatherCode = response.hourly.weathercode[0]; // Use first hourly code
        let weather = weatherCodes[weatherCode] || 'Unknown';
        let humidityArray = response.hourly.relativehumidity_2m;
        let humidity = Math.round(humidityArray.reduce((acc, curr) => curr + acc, 0) / humidityArray.length);
        let humidityUnit = '%';
        let wind = currentWeather.windspeed;
        let windUnit = 'km/h';

        console.log(temperature, temperatureUnit);
        console.log(weather);
        console.log(humidity, humidityUnit);
        console.log(wind, windUnit);

        details.innerHTML = '';

        let cityDOM = document.createElement('div');
        cityDOM.className = 'info-strip';
        cityDOM.innerHTML = `<p>City</p><p>${city}</p>`;

        let temperatureDOM = document.createElement('div');
        temperatureDOM.className = 'info-strip';
        temperatureDOM.innerHTML = `<p>Temperature</p><p>${temperature}${temperatureUnit}</p>`;

        let weatherDOM = document.createElement('div');
        weatherDOM.className = 'info-strip';
        weatherDOM.innerHTML = `<p>Weather</p><p>${weather}</p>`;

        let humidityDOM = document.createElement('div');
        humidityDOM.className = 'info-strip';
        humidityDOM.innerHTML = `<p>Humidity</p><p>${humidity}${humidityUnit}</p>`;

        let windDOM = document.createElement('div');
        windDOM.className = 'info-strip';
        windDOM.innerHTML = `<p>Wind</p><p>${wind}${windUnit}</p>`;

        details.appendChild(cityDOM);
        details.appendChild(temperatureDOM);
        details.appendChild(weatherDOM);
        details.appendChild(humidityDOM);
        details.appendChild(windDOM);

        let tempArr = JSON.parse(localStorage.getItem('history')) || [];
        if (!tempArr.includes(city)) {
            tempArr.push(city);
            localStorage.setItem('history', JSON.stringify(tempArr));
        }
        his = JSON.parse(localStorage.getItem('history'));
        populateHistory();
        historySearch();
    } catch (err) {
        details.innerHTML = '';
        console.log(err);
        let errCard = document.createElement('div');
        errCard.style.textAlign = 'center';
        errCard.style.fontSize = '2rem';
        errCard.textContent = 'Data Not Found';
        details.appendChild(errCard);
    }
}

form.addEventListener('submit', e => {
    e.preventDefault();
    let city = input.value;
    details.innerHTML = 'Loading...';
    getWeatherDetails(city);
    input.value = '';
});
