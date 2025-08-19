const API_KEY = '943fbe81705b26b35d8c54d5ad38740f';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const cityName = document.getElementById('city-name');
const currentDate = document.getElementById('current-date');
const currentTemp = document.getElementById('current-temp');
const weatherIcon = document.getElementById('weather-icon');
const conditionText = document.getElementById('condition-text');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const forecastContainer = document.getElementById('forecast-container');

// Evento de clique no botão de busca
searchBtn.addEventListener('click', () => {
    if (cityInput.value.trim() !== '') {
        getWeatherData(cityInput.value.trim());
    }
});

// Evento de pressionar Enter no input
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && cityInput.value.trim() !== '') {
        getWeatherData(cityInput.value.trim());
    }
});

// Função para formatar a data
function formatDate(timestamp) {
    const date = new Date(timestamp * 1000);
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('pt-BR', options);
}

// Função para formatar o dia da semana
function formatDay(timestamp) {
    const date = new Date(timestamp * 1000);
    const options = { weekday: 'short' };
    return date.toLocaleDateString('pt-BR', options);
}

// Função para obter o ícone do tempo
function getWeatherIcon(iconCode) {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

// Função para buscar dados da API
async function getWeatherData(city) {
    try {
        // Obter dados atuais
        const currentResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}&lang=pt_br`
        );
        
        if (!currentResponse.ok) {
            throw new Error('Cidade não encontrada');
        }
        
        const currentData = await currentResponse.json();
        
        // Obter previsão para os próximos dias
        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}&lang=pt_br`
        );
        
        const forecastData = await forecastResponse.json();
        
        // Exibir dados
        displayWeatherData(currentData, forecastData);
    } catch (error) {
        alert(error.message);
        console.error('Erro ao obter dados:', error);
    }
}

// Função para exibir os dados na interface
function displayWeatherData(currentData, forecastData) {
    // Dados atuais
    cityName.textContent = `${currentData.name}, ${currentData.sys.country}`;
    currentDate.textContent = formatDate(currentData.dt);
    currentTemp.textContent = Math.round(currentData.main.temp);
    weatherIcon.src = getWeatherIcon(currentData.weather[0].icon);
    weatherIcon.alt = currentData.weather[0].description;
    conditionText.textContent = currentData.weather[0].description;
    humidity.textContent = `${currentData.main.humidity}%`;
    wind.textContent = `${Math.round(currentData.wind.speed * 3.6)} km/h`;
    
    // Previsão para os próximos dias
    forecastContainer.innerHTML = '';
    
    // Filtrar para pegar apenas uma previsão por dia (a cada 24h)
    const dailyForecasts = forecastData.list.filter((item, index) => index % 8 === 0);
    
    dailyForecasts.slice(1, 6).forEach(day => {
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        
        forecastItem.innerHTML = `
            <div class="forecast-day">${formatDay(day.dt)}</div>
            <img class="forecast-icon" src="${getWeatherIcon(day.weather[0].icon)}" alt="${day.weather[0].description}">
            <div class="forecast-temp">
                <span class="max-temp">${Math.round(day.main.temp_max)}°</span>
                <span>/</span>
                <span class="min-temp">${Math.round(day.main.temp_min)}°</span>
            </div>
        `;
        
        forecastContainer.appendChild(forecastItem);
    });
}

// Obter dados da localização atual do usuário (opcional)
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
            fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}&lang=pt_br`)
                .then(response => response.json())
                .then(data => {
                    cityInput.value = data.name;
                    getWeatherData(data.name);
                })
                .catch(error => console.error('Erro ao obter dados por geolocalização:', error));
        },
        error => {
            console.warn('Permissão de localização negada:', error);
            // Carrega dados de uma cidade padrão
            getWeatherData('São Paulo');
        }
    );
} else {
    // Carrega dados de uma cidade padrão se a geolocalização não for suportada
    getWeatherData('São Paulo');
}
