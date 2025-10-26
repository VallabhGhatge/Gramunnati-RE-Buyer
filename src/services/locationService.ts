import Geolocation from '@react-native-community/geolocation';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import { check, request, PERMISSIONS, RESULTS, Permission } from 'react-native-permissions';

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
    if (Platform.OS === 'ios') {
      return PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
    } else {
      return PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
    }
  }

  async requestLocationPermission(): Promise<LocationPermissionResult> {
    try {
      const permission = this.getLocationPermission();
      console.log('🔵 Location Permission Request:', { permission });
      
      // Check current permission status
      const currentStatus = await check(permission);
      console.log('📍 Current Permission Status:', currentStatus);
      
      if (currentStatus === RESULTS.GRANTED) {
        console.log('✅ Location Permission Already Granted');
        return { granted: true };
      }
      
      if (currentStatus === RESULTS.DENIED) {
        // Request permission
        console.log('🔵 Requesting Location Permission...');
        const requestResult = await request(permission);
        console.log('📍 Permission Request Result:', requestResult);
        
        if (requestResult === RESULTS.GRANTED) {
          console.log('✅ Location Permission Granted');
          return { granted: true };
        } else if (requestResult === RESULTS.BLOCKED || requestResult === RESULTS.UNAVAILABLE) {
          console.log('❌ Location Permission Blocked or Unavailable');
          return { 
            granted: false, 
            error: 'Location permission is blocked or unavailable. Please enable it in settings.' 
          };
        } else {
          console.log('❌ Location Permission Denied');
          return { 
            granted: false, 
            error: 'Location permission was denied.' 
          };
        }
      }
      
      if (currentStatus === RESULTS.BLOCKED || currentStatus === RESULTS.UNAVAILABLE) {
        console.log('❌ Location Permission Already Blocked or Unavailable');
        return { 
          granted: false, 
          error: 'Location permission is blocked or unavailable. Please enable it in settings.' 
        };
      }
      
      console.log('❌ Location Permission Denied');
      return { 
        granted: false, 
        error: 'Location permission was denied.' 
      };
      
    } catch (error) {
      console.error('❌ Location Permission Error:', error);
      return { 
        granted: false, 
        error: 'Failed to request location permission.' 
      };
    }
  }

  async getCurrentLocation(): Promise<LocationPermissionResult> {
    try {
      // First check/request permission
      const permissionResult = await this.requestLocationPermission();
      
      if (!permissionResult.granted) {
        return permissionResult;
      }

      // Get current location
      console.log('🔵 Getting Current Location...');
      return new Promise((resolve) => {
        Geolocation.getCurrentPosition(
          (position) => {
            console.log('✅ Location Retrieved Successfully:', {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            });
            resolve({
              granted: true,
              coordinates: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              },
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
              default:
                errorMessage = 'Unknown location error.';
            }
            
            console.log('❌ Location Error Message:', errorMessage);
            resolve({
              granted: false,
              error: errorMessage,
            });
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
          }
        );
      });
      
    } catch (error) {
      console.error('❌ Location Service Error:', error);
      return { 
        granted: false, 
        error: 'Failed to get current location.' 
      };
    }
  }

  showLocationPermissionAlert(onRetry: () => void) {
    Alert.alert(
      'Location Permission Required',
      'This app needs access to your location to provide accurate weather forecasts. Please enable location permission in your device settings.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Open Settings',
          onPress: onRetry,
        },
      ]
    );
  }
}

export default LocationService.getInstance();
