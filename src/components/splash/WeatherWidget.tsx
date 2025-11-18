import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { HourlyForecast } from '../../redux/apis/weather.api';

interface WeatherWidgetProps {
  hourlyData: HourlyForecast[];
  currentTemperature?: number;
  locationLabel?: string;
  isLoading?: boolean;
}

const MAX_ITEMS = 5;

const WeatherWidget = ({
  hourlyData,
  currentTemperature,
  locationLabel,
  isLoading,
}: WeatherWidgetProps) => {
  if (isLoading) {
    return (
      <View style={styles.weatherWidget}>
        <Text style={styles.loadingText}>Loading weather...</Text>
      </View>
    );
  }

  if (!hourlyData || hourlyData.length === 0) {
    return null;
  }

  let displayData = hourlyData.slice(0, MAX_ITEMS);

  const nowIndex = hourlyData.findIndex((forecast) => forecast.time === 'Now');

  if (nowIndex !== -1) {
    const startIndex = Math.max(0, nowIndex - (MAX_ITEMS - 1));
    const beforeAndNow = hourlyData.slice(startIndex, nowIndex + 1);

    if (beforeAndNow.length >= MAX_ITEMS) {
      displayData = beforeAndNow.slice(-MAX_ITEMS);
    } else {
      const remaining = MAX_ITEMS - beforeAndNow.length;
      const after = hourlyData.slice(nowIndex + 1, nowIndex + 1 + remaining);
      displayData = [...beforeAndNow, ...after];
    }
  }

  return (
    <View style={styles.weatherWidget}>
      {locationLabel ? <Text style={styles.locationText}>{locationLabel}</Text> : null}
      {typeof currentTemperature === 'number' ? (
        <Text style={styles.currentTemp}>{currentTemperature}°</Text>
      ) : null}
      <View style={styles.weatherForecast}>
        {displayData.map((forecast, index) => (
          <View key={`${forecast.time}-${index}`} style={styles.weatherItem}>
            <Text style={styles.weatherLabel}>{forecast.time}</Text>
            <Text style={styles.weatherIcon}>{forecast.icon}</Text>
            <Text style={styles.weatherTemp}>{forecast.temperature}°</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  weatherWidget: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20
  },
  locationText: {
    color: 'white',
    fontSize: 12,
    marginBottom: 8,
    opacity: 0.9,
  },
  currentTemp: {
    color: 'white',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  weatherForecast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weatherItem: {
    alignItems: 'center',
  },
  weatherLabel: {
    color: 'white',
    fontSize: 12,
    marginBottom: 8,
    opacity: 0.8,
  },
  weatherIcon: {
    fontSize: 20,
    marginBottom: 8,
  },
  weatherTemp: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingText: {
    color: 'white',
    fontSize: 14,
    opacity: 0.8,
    textAlign: 'center',
  },
});

export default WeatherWidget; 