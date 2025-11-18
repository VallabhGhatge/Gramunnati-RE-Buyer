import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ImageBackground, Dimensions, Animated } from 'react-native';
import Typography from '../ui/Typography';
import WeatherWidget from './WeatherWidget';
import { SplashItem as SplashItemType } from '../../data/splashData';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import { WeatherData } from '../../redux/apis/weather.api';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface LocationName {
  name: string;
  country: string;
  state?: string;
  postalCode?: string;
}

interface SplashItemProps {
  item: SplashItemType;
  weatherData?: WeatherData;
  locationName?: LocationName;
  isWeatherVisible?: boolean;
  isWeatherLoading?: boolean;
}

const SplashItem = ({
  item,
  weatherData,
  locationName,
  isWeatherVisible,
  isWeatherLoading,
}: SplashItemProps) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const { t, i18n } = useTranslation();

  const factDetailText = getFactDetailText(item, t, i18n.language);

  useEffect(() => {
    // Reset animations when item changes
    fadeAnim.setValue(0);
    slideAnim.setValue(20);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [item]); // Add item as dependency to re-run animation when item changes

  return (
    <View style={styles.container}>
      <ImageBackground
        source={item.image}
        style={styles.slide}
        imageStyle={styles.imageStyle}
      >
        <View style={styles.overlay}>
          <Animated.View 
            style={[
              styles.slideContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Main Content */}
            <View style={styles.mainContent}>
              <View style={styles.titleContainer}>
                <Typography variant='displayLg' style={styles.title}>
                  {t(item.titleKey)}{' '}
                  <Typography variant='displayLg' style={styles.highlighted}>
                    {t(item.highlightedTextKey)}
                  </Typography>
                  {item.trailingTitleKey && (
                    <Typography variant='displayLg' style={styles.title}>
                      {"\n"}{t(item.trailingTitleKey)}
                    </Typography>
                  )}
                </Typography>
                {item.subtitleKey && (
                  <Typography variant='textSm' style={{ color: 'white', fontWeight: '500', marginTop: 12 }}>
                    {t(item.subtitleKey)}
                  </Typography>
                )}
              </View>
            </View>

            {/* Bottom Section */}
            <View style={styles.bottomSection}>
              {item.factTextKey && factDetailText && (
                <View style={styles.factRow}>
                  <Typography variant='textXs' style={styles.factTextStyle}>
                    {t(item.factTextKey)}
                  </Typography>
                  <View style={styles.factDivider} />
                  <Typography variant='textXs' style={styles.factDetailStyle}>
                    {factDetailText}
                  </Typography>
                </View>
              )}
              {item.showWeather && isWeatherVisible ? (
                <WeatherWidget
                  hourlyData={weatherData?.hourly ?? []}
                  currentTemperature={weatherData?.current.temperature}
                  locationLabel={formatLocationLabel(locationName, weatherData)}
                  isLoading={isWeatherLoading}
                />
              ) : null}
            </View>
          </Animated.View>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: screenWidth,
    height: screenHeight,
  },
  slide: {
    width: '100%',
    height: '100%',
  },
  imageStyle: {
    resizeMode: 'cover',
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  slideContent: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 50,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  titleContainer: {
    marginBottom: 16,
  },
  title: {
    fontWeight: '700',
    color: 'white',
  },
  highlighted: {
    backgroundColor: theme.colors.secondary[600],
    color: theme.colors.gray?.[900] || '#1a1a1a',
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontWeight: '700',
  },
  bottomSection: {
    marginBottom: 200,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  factTextStyle: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  factDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.5)',
    flex: 1,
    marginLeft: 6,
    marginRight: 6
  },
  factDetailStyle: {
    color: 'white',
    fontWeight: '400',
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'right',
  },
});

const formatLocationLabel = (locationName?: LocationName, weatherData?: WeatherData) => {
  if (!locationName) {
    return weatherData?.location.name || undefined;
  }

  const parts = [locationName.name];
  if (locationName.state) {
    parts.push(locationName.state);
  }
  if (locationName.country) {
    parts.push(locationName.country);
  }

  return parts.filter(Boolean).join(', ');
};

const getFactDetailText = (
  item: SplashItemType,
  translate: (key: string) => string,
  language?: string,
) => {
  if (item.factDetailDynamic) {
    return formatDateTimeForLocale(language);
  }

  if (item.factDetailKey) {
    return translate(item.factDetailKey);
  }

  return undefined;
};

const formatDateTimeForLocale = (language?: string) => {
  const now = new Date();
  const locale = language || 'en';
  const fallbackLocale = 'en';

  const formatWithFallback = (locales: string | string[], options: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(locales, options).format(now);
    } catch {
      return new Intl.DateTimeFormat(fallbackLocale, options).format(now);
    }
  };

  const datePart = formatWithFallback(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const timePart = formatWithFallback(locale, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${datePart}\n${timePart}`;
};

export default SplashItem; 