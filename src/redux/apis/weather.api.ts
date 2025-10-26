import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface CurrentWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  icon: string;
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  condition: string;
  icon: string;
}

export interface DailyForecast {
  date: string;
  dayName: string;
  dayTemp: number;
  nightTemp: number;
  condition: string;
  icon: string;
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  location: {
    name: string;
    country: string;
    state?: string;
    postalCode?: string;
  };
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

// Using Open-Meteo API (free, no API key required)
const WEATHER_BASE_URL = 'https://api.open-meteo.com/v1';

export const weatherApi = createApi({
  reducerPath: 'weatherApi',
  baseQuery: fetchBaseQuery({
    baseUrl: WEATHER_BASE_URL,
  }),
  tagTypes: ['Weather'],
  endpoints: (builder) => ({
    getWeatherByCoordinates: builder.query<WeatherData, LocationCoordinates>({
      query: ({ latitude, longitude }) => {
        const params = {
          latitude,
          longitude,
          current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
          hourly: 'temperature_2m,weather_code',
          daily: 'weather_code,temperature_2m_max,temperature_2m_min',
          timezone: 'auto',
          forecast_days: 7,
        };
        console.log('🔵 Weather API Request:', JSON.stringify({ latitude, longitude, params }, null, 2));
        return {
          url: '/forecast',
          params,
        };
      },
      async onQueryStarted({ latitude, longitude }, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Weather API Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Weather API Error:', error);
        }
      },
      transformResponse: (response: any): WeatherData => {
        const { current, hourly, daily } = response;
        
        // Transform current weather
        const currentWeather: CurrentWeather = {
          temperature: Math.round(current.temperature_2m),
          humidity: current.relative_humidity_2m,
          windSpeed: Math.round(current.wind_speed_10m * 3.6), // Convert m/s to km/h
          condition: getWeatherCondition(current.weather_code),
          icon: getWeatherIcon(current.weather_code),
        };

        // Transform hourly forecast (next 24 hours)
        const hourlyForecast: HourlyForecast[] = hourly.time.slice(0, 24).map((time: string, index: number) => ({
          time: formatHourlyTime(time),
          temperature: Math.round(hourly.temperature_2m[index]),
          condition: getWeatherCondition(hourly.weather_code[index]),
          icon: getWeatherIcon(hourly.weather_code[index]),
        }));

        // Transform daily forecast
        const dailyForecast: DailyForecast[] = daily.time.map((date: string, index: number) => ({
          date,
          dayName: getDayName(date, index),
          dayTemp: Math.round(daily.temperature_2m_max[index]),
          nightTemp: Math.round(daily.temperature_2m_min[index]),
          condition: getWeatherCondition(daily.weather_code[index]),
          icon: getWeatherIcon(daily.weather_code[index]),
        }));

        return {
          current: currentWeather,
          hourly: hourlyForecast,
          daily: dailyForecast,
          location: {
            name: 'Current Location', // Will be updated with reverse geocoding
            country: '',
            state: '',
            postalCode: '',
          },
        };
      },
      providesTags: ['Weather'],
    }),
    getLocationName: builder.query<{name: string, country: string, state?: string, postalCode?: string}, LocationCoordinates>({
      query: ({ latitude, longitude }) => {
        const params = {
          latitude,
          longitude,
          localityLanguage: 'en',
        };
        console.log('🔵 Location API Request:', JSON.stringify({ latitude, longitude, params }, null, 2));
        return {
          url: 'https://api.bigdatacloud.net/data/reverse-geocode-client',
          params,
        };
      },
      async onQueryStarted({ latitude, longitude }, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Location API Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Location API Error:', error);
        }
      },
      transformResponse: (response: any) => ({
        name: response.locality || response.city || 'Unknown',
        country: response.countryName || '',
        state: response.principalSubdivision || '',
        postalCode: response.postcode || '',
      }),
    }),
  }),
});

// Helper functions for weather data transformation
function getWeatherCondition(code: number): string {
  const conditions: { [key: number]: string } = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail',
  };
  return conditions[code] || 'Unknown';
}

function getWeatherIcon(code: number): string {
  const icons: { [key: number]: string } = {
    0: '☀️',
    1: '🌤️',
    2: '⛅',
    3: '☁️',
    45: '🌫️',
    48: '🌫️',
    51: '🌦️',
    53: '🌦️',
    55: '🌦️',
    56: '🌨️',
    57: '🌨️',
    61: '🌧️',
    63: '🌧️',
    65: '🌧️',
    66: '🌨️',
    67: '🌨️',
    71: '❄️',
    73: '❄️',
    75: '❄️',
    77: '❄️',
    80: '🌦️',
    81: '🌦️',
    82: '🌧️',
    85: '❄️',
    86: '❄️',
    95: '⛈️',
    96: '⛈️',
    99: '⛈️',
  };
  return icons[code] || '❓';
}

function formatHourlyTime(timeString: string): string {
  const date = new Date(timeString);
  const now = new Date();
  const diffInHours = Math.floor((date.getTime() - now.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours === 0) return 'Now';
  if (diffInHours < 0) return 'Past';
  
  const hours = date.getHours();
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  
  return `${displayHours}${period}`;
}

function getDayName(dateString: string, index: number): string {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  if (index === 0) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return dayNames[date.getDay()];
}

export const { useGetWeatherByCoordinatesQuery, useGetLocationNameQuery } = weatherApi;
