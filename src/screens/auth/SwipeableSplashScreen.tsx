import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, FlatList, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { skipToken } from '@reduxjs/toolkit/query';
import theme from '../../theme';
import Button from '../../components/ui/Button';
import SplashItem from '../../components/splash/SplashItem';
import { splashData } from '../../data/splashData';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import { useTranslation } from 'react-i18next';
import { storage } from '../../hooks/useMMKVStorage';
import { useGuestLoginMutation } from '../../redux/apis/auth.api';
import locationService, { LocationCoordinates } from '../../services/locationService';
import {
  useGetWeatherByCoordinatesQuery,
  useGetLocationNameQuery,
} from '../../redux/apis/weather.api';

const { width: screenWidth } = Dimensions.get('window');

const SwipeableSplashScreen = () => {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef(null);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();
  const [guestLogin] = useGuestLoginMutation();
  const [hasWeatherPermission, setHasWeatherPermission] = useState(false);
  const [locationCoordinates, setLocationCoordinates] = useState<LocationCoordinates | null>(null);
  const [hasAttemptedPermission, setHasAttemptedPermission] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const initializeWeatherPreview = async () => {
      try {
        const result = await locationService.getCurrentLocation();

        if (!isMounted) {
          return;
        }

        if (result.granted && result.coordinates) {
          setHasWeatherPermission(true);
          setLocationCoordinates(result.coordinates);
        } else {
          setHasWeatherPermission(false);
          setLocationCoordinates(null);
        }
      } catch (error) {
        console.error('Failed to initialise splash weather preview:', error);
        if (isMounted) {
          setHasWeatherPermission(false);
          setLocationCoordinates(null);
        }
      } finally {
        if (isMounted) {
          setHasAttemptedPermission(true);
        }
      }
    };

    initializeWeatherPreview();

    return () => {
      isMounted = false;
    };
  }, []);

  const shouldFetchWeather = hasWeatherPermission && !!locationCoordinates;

  const weatherQueryArg = shouldFetchWeather ? locationCoordinates : skipToken;

  const {
    data: splashWeatherData,
    isLoading: splashWeatherLoading,
    isFetching: splashWeatherFetching,
  } = useGetWeatherByCoordinatesQuery(weatherQueryArg);

  const { data: splashLocationName } = useGetLocationNameQuery(weatherQueryArg);

  const onViewableItemsChanged = ({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  };

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50
  };

  const handleRemindLater = async () => {
    try {
      setIsLoading(true);
      storage.set('SPLASH_SEEN', true);
      await guestLogin().unwrap();
      // Navigate to the main app screen or home screen
      // navigation.reset({
      //   index: 0,
      //   routes: [{ name: 'MainTabs' }],
      // });
    } catch (error) {
      console.error('Failed to login as guest:', error);
      // Handle error appropriately
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = () => {
    storage.set('SPLASH_SEEN', true)
    navigation.navigate('LoginScreen');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {/* Pagination Indicators */}
        <View style={styles.pagination}>
          {splashData.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                {
                  backgroundColor: index === currentIndex
                    ? theme.colors.primary?.[600]
                    : index <= currentIndex
                      ? theme.colors.primary?.[600]
                      : theme.colors.gray?.[300] || '#d1d5db'
                }
              ]}
            />
          ))}
        </View>

        {/* Carousel */}
        <FlatList
          ref={flatListRef}
          data={splashData}
          renderItem={({ item }) => (
            <SplashItem
              item={item}
              weatherData={splashWeatherData}
              locationName={splashLocationName}
              isWeatherVisible={
                item.showWeather &&
                hasAttemptedPermission &&
                (!!splashWeatherData || splashWeatherLoading || splashWeatherFetching)
              }
              isWeatherLoading={item.showWeather && (splashWeatherLoading || splashWeatherFetching)}
            />
          )}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          bounces={false}
          scrollEventThrottle={16}
          getItemLayout={(_, index) => ({
            length: screenWidth,
            offset: screenWidth * index,
            index,
          })}
        />

        {/* Bottom Buttons */}
        <View
          style={[
            styles.bottomButtons,
            {
              paddingBottom: 1 + insets.bottom,
              bottom: insets.bottom > 0 ? 10 + insets.bottom : 20,
            },
          ]}
        >
          <Button
            variant='secondary'
            title={t('splash.remindLater')}
            onPress={handleRemindLater}
            loading={isLoading}
            disabled={isLoading}
          />
          <Button
            title={t('splash.signInSignUp')}
            onPress={handleSignIn}
            disabled={isLoading}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
  },
  pagination: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 22,
    gap: 8,
    zIndex: 1,
  },
  paginationDot: {
    width: '50%',
    height: 4,
    borderRadius: 2,
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    paddingHorizontal: 22,
    paddingBottom: 14,
    gap: 12,
  },
});

export default SwipeableSplashScreen;