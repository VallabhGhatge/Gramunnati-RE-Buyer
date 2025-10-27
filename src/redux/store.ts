import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { storage } from '../hooks/useMMKVStorage';
import { persistReducer, persistStore, PURGE, FLUSH, REHYDRATE, PAUSE, PERSIST, REGISTER } from 'redux-persist';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from './slices/auth.slice';
import commonSlice from './slices/common.slice';
import cartReducer from './slices/cart.slice';
import weatherReducer from './slices/weather.slice';
import wishlistReducer from './slices/wishlist.slice';
import { authApi } from './apis/auth.api';
import { weatherApi } from './apis/weather.api';
import { faqApi } from './apis/faq.api';
import { cropCareApi } from './apis/cropCare.api';

// Enhanced Redux storage adapter for MMKV
const reduxStorage = {
  setItem: (key: string, value: string) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: (key: string) => {
    const value = storage.getString(key);
    return Promise.resolve(value ?? null);
  },
  removeItem: (key: string) => {
    storage.delete(key);
    return Promise.resolve();
  },
  getAllKeys: () => {
    const keys = storage.getAllKeys();
    return Promise.resolve(keys);
  }
};

// Persist config for leads slice
const leadsPersistConfig = {
  key: 'leads',
  storage: reduxStorage,
  blacklist: ['lastPageLoaded']
};

// Persist config for API cache
// const apiPersistConfig = {
//   key: cpcrmApi.reducerPath,
//   storage: reduxStorage,
//   blacklist: ['mutations', 'provided', 'subscriptions', 'config']
// };

// // Root persist config
const rootPersistConfig = {
  key: 'root',
  storage: reduxStorage,
  blacklist: [authApi.reducerPath, 'common', 'cart'], // Exclude API, common, and cart from root persist
  version: 1, // Version helps with migrations
  migrate: (state: any) => {
    // Migration logic if needed
    return Promise.resolve(state);
  }
};

// Base app reducer
const appReducer = combineReducers({
    auth: authReducer,
    common: commonSlice,
    cart: cartReducer,
    weather: weatherReducer,
    wishlist: wishlistReducer,
    [authApi.reducerPath]: authApi.reducer,
    [weatherApi.reducerPath]: weatherApi.reducer,
    [faqApi.reducerPath]: faqApi.reducer,
    [cropCareApi.reducerPath]: cropCareApi.reducer
});

// Root reducer with reset capability
const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: any) => {
  if (action.type === 'RESET_APP') {
    // Clear MMKV storage for all redux-persist keys
    const persistKeys = [
    //   rootPersistConfig.key,
      leadsPersistConfig.key,
    //   apiPersistConfig.key
    ];
    
    persistKeys.forEach(key => reduxStorage.removeItem(`persist:${key}`));

    // Return initial state
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

const persistedReducer = persistReducer(rootPersistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]
      }
    }).concat(authApi.middleware, weatherApi.middleware, faqApi.middleware, cropCareApi.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store, null, () => {
  // Optional callback after rehydration completes
});

// Enable refetch behaviors
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;