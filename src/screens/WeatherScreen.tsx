import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Platform,
  ImageBackground,
  StatusBar,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import {
  useGetWeatherByCoordinatesQuery,
  useGetLocationNameQuery,
  HourlyForecast,
} from '../redux/apis/weather.api';
import {
  setCurrentLocation,
  setLocationPermissionGranted,
  setError,
  setLoading,
} from '../redux/slices/weather.slice';
import locationService from '../services/locationService';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import GPSIcon from '../assets/icons/GPSIcon';
import CloudSunnyIcon from '../assets/icons/CloudSunnyIcon';
import CloudDrizzleIcon from '../assets/icons/CloudDrizzleIcon';
import WindIcon from '../assets/icons/WindIcon';

const getHourlyDisplayData = (hourly: HourlyForecast[], limit: number) => {
  if (!Array.isArray(hourly) || hourly.length === 0 || limit <= 0) {
    return [];
  }

  const nowIndex = hourly.findIndex((forecast) => forecast.time === 'Now');

  if (nowIndex === -1) {
    return hourly.slice(0, limit);
  }

  const startIndex = Math.max(0, nowIndex - 4);
  const beforeAndNow = hourly.slice(startIndex, nowIndex + 1);

  let result = beforeAndNow;

  if (result.length > limit) {
    result = result.slice(result.length - limit);
  }

  const remaining = limit - result.length;

  if (remaining > 0) {
    const after = hourly.slice(nowIndex + 1, nowIndex + 1 + remaining);
    result = result.concat(after);
  }

  return result;
};

const WeatherScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentLocation, locationPermissionGranted, error } = useSelector(
    (state: RootState) => state.weather
  );
  
  const [refreshing, setRefreshing] = useState(false);
  const [shouldShowPermissionAlert, setShouldShowPermissionAlert] = useState(false);

  // Weather API queries
  const {
    data: weatherData,
    isLoading: weatherLoading,
    error: weatherError,
    refetch: refetchWeather,
  } = useGetWeatherByCoordinatesQuery(currentLocation!, {
    skip: !currentLocation,
  });

  const {
    data: locationName,
    refetch: refetchLocation,
  } = useGetLocationNameQuery(currentLocation!, {
    skip: !currentLocation,
  });

  const hourlyDisplayData = useMemo(() => {
    if (!weatherData?.hourly) {
      return [];
    }
    return getHourlyDisplayData(weatherData.hourly, 12);
  }, [weatherData?.hourly]);

  useEffect(() => {
    console.log('🔵 WeatherScreen Mounted, Initializing Location...');
    initializeLocation();
  }, []);

  useEffect(() => {
    if (weatherError) {
      console.error('❌ Weather API Error:', weatherError);
      dispatch(setError('Failed to fetch weather data'));
    }
  }, [weatherError, dispatch]);

  useEffect(() => {
    if (shouldShowPermissionAlert) {
      showPermissionAlert();
    }
  }, [shouldShowPermissionAlert]);

  const initializeLocation = async () => {
    try {
      console.log('🔵 Initializing Location...');
      dispatch(setLoading(true));
      const result = await locationService.getCurrentLocation();
      
      if (result.granted && result.coordinates) {
        console.log('✅ Location Initialized Successfully:', result.coordinates);
        dispatch(setCurrentLocation(result.coordinates));
        dispatch(setLocationPermissionGranted(true));
        dispatch(setError(null));
      } else {
        console.log('❌ Location Initialization Failed:', result.error);
        dispatch(setLocationPermissionGranted(false));
        dispatch(setError(result.error || 'Location permission denied'));
        setShouldShowPermissionAlert(true);
      }
    } catch (error) {
      console.error('❌ Location Initialization Error:', error);
      dispatch(setError('Failed to get location'));
      setShouldShowPermissionAlert(true);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleRefresh = async () => {
    console.log('🔵 Refreshing Weather Data...');
    setRefreshing(true);
    try {
      if (currentLocation) {
        console.log('📍 Current Location Available, Refetching APIs...');
        await refetchWeather();
        await refetchLocation();
        console.log('✅ Weather Data Refreshed Successfully');
      } else {
        console.log('📍 No Current Location, Initializing...');
        await initializeLocation();
      }
    } catch (error) {
      console.error('❌ Refresh Error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLocationPermission = () => {
    setShouldShowPermissionAlert(false);
    initializeLocation();
  };

  const formatLocationString = () => {
    if (!locationName) return 'Loading location...';
    const parts = [locationName.name];
    if (locationName.state) parts.push(locationName.state);
    if (locationName.country) parts.push(locationName.country);
    if (locationName.postalCode) parts.push(locationName.postalCode);
    return parts.join(', ');
  };

  const renderCurrentWeather = () => {
    if (!weatherData) return null;

    const { current } = weatherData;
    
    return (
      <View style={styles.currentWeatherContainer}>
        <ImageBackground
          source={require('../assets/images/cloud.png')}
          style={styles.currentWeatherBackground}
          resizeMode="cover"
        >
          <View style={styles.currentWeatherContent}>
            <Typography variant="display2xl" style={styles.currentTemp}>
              {current.temperature}°<Typography variant='displayLg' style={{fontWeight:400}}>c</Typography>
            </Typography>
            
            <View style={styles.locationContainer}>
              <View style={styles.locationIcon}>
                <GPSIcon size={16}/>
              </View>
              <Typography variant="textSm" style={styles.locationText}>
                {formatLocationString()}
              </Typography>
            </View>
            
            <TouchableOpacity onPress={handleLocationPermission}>
              <Typography variant="textXs" style={styles.changeLocationText}>
                Change Location
              </Typography>
            </TouchableOpacity>


            <View style={styles.weatherCardsContainer}>
              <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
                <View style={styles.weatherCardLarge}>
                  <CloudSunnyIcon size={16} />
                  <Typography variant="textXs" style={styles.weatherCardText}>
                    {current.condition} {weatherData?.daily[0]?.dayTemp}°/{weatherData?.daily[0]?.nightTemp}°
                  </Typography>
                </View>
              </View>
              
              <View style={styles.weatherCardsRow}>
                <View style={styles.weatherCardLarge}>
                  <CloudDrizzleIcon size={16} />
                  <Typography variant="textXs" style={styles.weatherCardText}>
                    Humidity {current.humidity}%
                  </Typography>
                </View>
                
                <View style={styles.weatherCardLarge}>
                  <WindIcon size={16} />
                  <Typography variant="textXs" style={styles.weatherCardText}>
                    Wind {current.windSpeed} km/h
                  </Typography>
                </View>
              </View>
            </View>
          </View>
        </ImageBackground>
      </View>
    );
  };

  const renderTodayWeather = () => {
    if (!weatherData || hourlyDisplayData.length === 0) return null;
    
    return (
      <View style={styles.sectionContainer}>
        <Typography variant="textLg" style={styles.sectionTitle}>
          Today's Weather
        </Typography>
        
        <View style={{padding:16, backgroundColor:theme.colors.gray[50], marginBottom:12}}>
        <Typography variant="textXs" style={styles.sectionDescription}>
          Cloudy conditions from 1AM-9AM, with showers expected at 9AM
        </Typography>
          <View
            style={{
              height: 1,
              backgroundColor: theme.colors.gray[200],
            }}
          />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.hourlyScrollView}
          contentContainerStyle={styles.hourlyContainer}
        >
          {hourlyDisplayData.map((hour, index) => (
            <View key={index} style={styles.hourlyCard}>
              <Typography variant="textXs" style={styles.hourlyTime}>
                {hour.time}
              </Typography>
              <Typography variant="textXs" style={styles.hourlyIcon}>
                {hour.icon}
              </Typography>
              <Typography variant="textXs" style={styles.hourlyTemp}>
                {hour.temperature}°
              </Typography>
            </View>
          ))}
        </ScrollView>
        </View>
      </View>
    );
  };

  const renderSevenDayForecast = () => {
    if (!weatherData) return null;

    const { daily } = weatherData;
    
    return (
      <View style={styles.sectionContainer}>
        <Typography variant="textLg" style={styles.sectionTitle}>
          7 Day Forecast
        </Typography>

        <View style={{padding:16, backgroundColor: theme.colors.gray[50], gap:22 }}>
        {daily.map((day, index) => (
          <View key={index} style={styles.dailyForecastRow}>
            <View style={styles.dailyInfo}>
              <Typography variant="textSm" style={styles.dailyDate}>
                {day.dayName}, {new Date(day.date).getDate()} {new Date(day.date).toLocaleDateString('en-US', { month: 'short' })}
              </Typography>
              <Typography variant="textXs" style={styles.dailyTemps}>
                Day {day.dayTemp}°c, Night {day.nightTemp}°c
              </Typography>
            </View>
            <Typography variant="textLg" style={styles.dailyIcon}>
              {day.icon}
            </Typography>
          </View>
        ))}
        </View>
      </View>
    );
  };

  const renderLoadingState = () => (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.loadingContainer}>
        <Typography variant="textLg">Loading weather data...</Typography>
      </View>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <Typography variant="textLg" style={styles.errorText}>
        {error || 'Failed to load weather data'}
      </Typography>
      <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
        <Typography variant="textSm" style={styles.retryButtonText}>
          Retry
        </Typography>
      </TouchableOpacity>
  </View>
);

  const showPermissionAlert = () => {
    Alert.alert(
      'Location Permission Required',
      'This app needs access to your location to provide accurate weather forecasts. Please enable location permission in your device settings.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => setShouldShowPermissionAlert(false),
        },
        {
          text: 'Open Settings',
          onPress: handleLocationPermission,
        },
      ]
    );
  };

  if (weatherLoading || (!weatherData && !error)) {
    return renderLoadingState();
  }

  if (error && !weatherData) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        {renderErrorState()}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {renderCurrentWeather()}
        {renderTodayWeather()}
        {renderSevenDayForecast()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // Add bottom padding for tab bar
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: theme.colors.error[500],
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: theme.colors.primary[600],
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  currentWeatherContainer: {
    marginBottom: 4,
    color: '#fff',
  },
  currentWeatherBackground: {
    paddingTop: Platform.OS === 'ios' ? 80 : 60, // Account for status bar
    paddingBottom: 16,
    paddingHorizontal: 20,
    minHeight: 350,
  },
  currentWeatherContent: {
    alignItems: 'center',
    paddingTop:82
  },
  currentTemp: {
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingHorizontal:12
  },
  locationIcon: {

  },
  locationText: {
    color: theme.colors.gray[700],
    fontWeight:400,
    textAlign: 'center'
  },
  changeLocationText: {
    color: theme.colors.primary[600],
    textDecorationLine: 'underline',
    marginBottom: 20,
  },
  weatherCardsContainer: {
    width: '100%'
  },
  weatherCardLarge: {
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent:'space-evenly',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[100],
    gap: 4,
    backgroundColor: '#ffffff',
    width:180
  },
  weatherCardsRow: {
    flexDirection: 'row',
    flex:1,
    justifyContent:'space-between'
  },
  weatherCardText: {
    color: '#333',
    fontWeight: '500',
  },
  sectionContainer: {
    paddingHorizontal:16,
    gap:12
  },
  sectionTitle: {
    color: '#333',
    fontWeight: 'bold',
  },
  sectionDescription: {
    color: '#666',
    marginBottom: 16,
    fontWeight:400
  },
  hourlyScrollView: {
    marginHorizontal: -20,
  },
  hourlyContainer: {
    paddingHorizontal: 20,
  },
  hourlyCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 12,
    minWidth: 60,
  },
  hourlyTime: {
    color: '#666',
    marginBottom: 4,
  },
  hourlyIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  hourlyTemp: {
    color: '#333',
    fontWeight: '500',
  },
  dailyForecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dailyInfo: {
    flex: 1,
  },
  dailyDate: {
     color:theme.colors.gray[700],
    fontWeight: '700',
    marginBottom: 2,
  },
  dailyTemps: {
    color:theme.colors.gray[700],
    fontWeight:400
  },
  dailyIcon: {
    fontSize: 24,
  },
});

export default WeatherScreen; 