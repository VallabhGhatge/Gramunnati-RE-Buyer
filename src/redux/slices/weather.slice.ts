import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WeatherData, LocationCoordinates } from '../apis/weather.api';

interface WeatherState {
  currentLocation: LocationCoordinates | null;
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  locationPermissionGranted: boolean;
  lastUpdated: number | null;
}

const initialState: WeatherState = {
  currentLocation: null,
  weatherData: null,
  isLoading: false,
  error: null,
  locationPermissionGranted: false,
  lastUpdated: null,
};

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    setCurrentLocation: (state, action: PayloadAction<LocationCoordinates>) => {
      state.currentLocation = action.payload;
    },
    setWeatherData: (state, action: PayloadAction<WeatherData>) => {
      state.weatherData = action.payload;
      state.lastUpdated = Date.now();
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    setLocationPermissionGranted: (state, action: PayloadAction<boolean>) => {
      state.locationPermissionGranted = action.payload;
    },
    clearWeatherData: (state) => {
      state.weatherData = null;
      state.currentLocation = null;
      state.error = null;
      state.lastUpdated = null;
    },
  },
});

export const {
  setCurrentLocation,
  setWeatherData,
  setLoading,
  setError,
  setLocationPermissionGranted,
  clearWeatherData,
} = weatherSlice.actions;

export default weatherSlice.reducer;
