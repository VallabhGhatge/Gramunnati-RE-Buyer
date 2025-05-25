import { MMKV } from 'react-native-mmkv';
import { useEffect, useState, useCallback } from 'react';

/**
 * MMKV storage instance with safe configuration.
 */
export const storage = new MMKV({
  id: 'app-storage',
  encryptionKey: 'my-secret-key', 
});

export const clearMMKVStorage = () => {
  const keys = storage.getAllKeys();
  keys.forEach(key => {
    console.log('deleting data from storage',key)
    storage.delete(key)
  });
};

/**
 * Custom Hook to handle MMKV storage read/write operations with auto-init.
 */
export const useMMKVStorage = <T,>(key: string, defaultValue?: T) => {
  const [value, setValue] = useState<T | undefined>(() => {
    try {
      const storedValue = storage.getString(key);
      return storedValue ? (JSON.parse(storedValue) as T) : defaultValue;
    } catch (error) {
      console.error(`[MMKV] Error reading key "${key}":`, error);
      return defaultValue;
    }
  });

  /**
   * Function to set a value in MMKV storage safely.
   */
  const setStoredValue = useCallback(
    (newValue: T) => {
      try {
        if (newValue === null || newValue === undefined) {
          storage.delete(key);
          setValue(defaultValue);
        } else {
          storage.set(key, JSON.stringify(newValue));
          setValue(newValue);
        }
      } catch (error) {
        console.error(`[MMKV] Error setting key "${key}":`, error);
      }
    },
    [key, defaultValue]
  );

  /**
   * Function to remove a key from MMKV storage safely.
   */
  const removeStoredValue = useCallback(() => {
    try {
      storage.delete(key);
      setValue(defaultValue);
    } catch (error) {
      console.error(`[MMKV] Error removing key "${key}":`, error);
    }
  }, [key, defaultValue]);

  /**
   * Subscribe to MMKV updates to keep state in sync.
   */
  useEffect(() => {
    const listener = storage.addOnValueChangedListener((updatedKey) => {
      if (updatedKey === key) {
        try {
          const newValue = storage.getString(key);
          setValue(newValue ? (JSON.parse(newValue) as T) : defaultValue);
        } catch (error) {
          console.error(`[MMKV] Error updating key "${key}":`, error);
        }
      }
    });

    return () => {
      listener.remove();
    };
  }, [key, defaultValue]);

  return { value, setStoredValue, removeStoredValue };
};
