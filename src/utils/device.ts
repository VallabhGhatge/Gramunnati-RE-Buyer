import DeviceInfo from 'react-native-device-info';
import { storage } from '../hooks/useMMKVStorage';

const TRACKING_ID_KEY = 'TRACKING_ID';
const DEVICE_ID_KEY = 'deviceId';

// Generate a unique tracking ID that persists until app restart
export const getTrackingId = (): string => {
  let trackingId = storage.getString(TRACKING_ID_KEY);
  
  if (!trackingId) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    trackingId = `${timestamp}-${random}`;
    storage.set(TRACKING_ID_KEY, trackingId);
  }
  
  return trackingId;
};

// Get the actual device ID (fetch from storage first, then from device)
export const getDeviceId = async (): Promise<string> => {
  try {
    // First, try to get from storage
    const storedDeviceId = storage.getString(DEVICE_ID_KEY);
    if (storedDeviceId) {
      console.log('📱 Retrieved stored Device ID:', storedDeviceId);
      return storedDeviceId;
    }
    
    // If not in storage, get from device and store it
    const uniqueId = await DeviceInfo.getUniqueId();
    storage.set(DEVICE_ID_KEY, uniqueId);
    console.log('💾 Device ID fetched from device and stored:', uniqueId);
    return uniqueId;
  } catch (error) {
    console.error('Error getting device ID:', error);
    // Fallback to a random UUID if device ID cannot be obtained
    const fallbackId = 'unknown-device-' + Math.random().toString(36).substring(7);
    storage.set(DEVICE_ID_KEY, fallbackId);
    return fallbackId;
  }
}; 