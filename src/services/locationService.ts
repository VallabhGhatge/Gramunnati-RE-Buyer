  import Geolocation from '@react-native-community/geolocation';
  import { Platform, Alert, } from 'react-native';
  import { check, request, PERMISSIONS, RESULTS, Permission ,openSettings } from 'react-native-permissions';

  export interface LocationCoordinates {
    latitude: number;
    longitude: number;
  }

  export interface LocationPermissionResult {
    granted: boolean;
    coordinates?: LocationCoordinates;
    error?: string;
  }

  class LocationService {
    private static instance: LocationService;

    public static getInstance(): LocationService {
      if (!LocationService.instance) {
        LocationService.instance = new LocationService();
      }
      return LocationService.instance;
    }

    private getLocationPermission(): Permission {
      return Platform.OS === 'ios'
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
    }

    async requestLocationPermission(): Promise<LocationPermissionResult> {
      try {
        const permission = this.getLocationPermission();
        console.log('🔵 Location Permission Request:', { permission });

        const currentStatus = await check(permission);
        console.log('📍 Current Permission Status:', currentStatus);

        if (currentStatus === RESULTS.GRANTED) {
          return { granted: true };
        }

        if (currentStatus === RESULTS.DENIED || currentStatus === RESULTS.BLOCKED) {
          const requestResult = await request(permission);
          console.log('📍 Permission Request Result:', requestResult);

          if (requestResult === RESULTS.GRANTED) {
            return { granted: true };
          }

          return {
            granted: false,
            error:
              requestResult === RESULTS.BLOCKED
                ? 'Permission blocked. Enable from settings.'
                : 'Permission denied.',
          };
        }

        return {
          granted: false,
          error: 'Permission unavailable.',
        };

      } catch (error) {
        console.error('❌ Location Permission Error:', error);
        return {
          granted: false,
          error: 'Failed to request location permission.',
        };
      }
    }

    async getCurrentLocation(): Promise<LocationPermissionResult> {
      try {
        const permissionResult = await this.requestLocationPermission();

        if (!permissionResult.granted) {
          return permissionResult;
        }

        console.log('🔵 Getting Current Location...');

        return new Promise((resolve) => {
          Geolocation.getCurrentPosition(
            (position) => {
              const { latitude, longitude, accuracy } = position.coords;

              console.log('✅ Location Retrieved:', {
                latitude,
                longitude,
                accuracy,
              });

              resolve({
                granted: true,
                coordinates: { latitude, longitude },
              });
            },
            (error) => {
              console.error('❌ Location Error:', error);

              let errorMessage = 'Failed to get current location.';

              switch (error.code) {
                case 1:
                  errorMessage = 'Location permission denied.';
                  break;
                case 2:
                  errorMessage = 'Location unavailable.';
                  break;
                case 3:
                  errorMessage = 'Location request timeout.';
                  break;
              }

              console.log('🔁 Retrying with low accuracy...');

              Geolocation.getCurrentPosition(
                (position) => {
                  resolve({
                    granted: true,
                    coordinates: {
                      latitude: position.coords.latitude,
                      longitude: position.coords.longitude,
                    },
                  });
                },
                () => {
                  resolve({
                    granted: false,
                    error: errorMessage,
                  });
                },
                {
                  enableHighAccuracy: false,
                  timeout: 30000,
                  maximumAge: 0,
                }
              );
            },
            {
              enableHighAccuracy: true,
              timeout: 30000,  
              maximumAge: 0,   
            }
          );
        });

      } catch (error) {
        console.error('❌ Location Service Error:', error);
        return {
          granted: false,
          error: 'Failed to get current location.',
        };
      }
    }

   showLocationPermissionAlert() {
  Alert.alert(
    'Location Permission Required',
    'Please enable location permission from settings.',
    [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Open Settings', 
        onPress: () => {
          openSettings().catch(() => {
            console.log('Cannot open settings');
          });
        }
      },
    ]
  );
}}

  export default LocationService.getInstance();