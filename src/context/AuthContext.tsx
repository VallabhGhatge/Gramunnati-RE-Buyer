import React, {createContext, useContext, ReactNode, useEffect} from 'react';
import {clearMMKVStorage, useMMKVStorage} from '../hooks/useMMKVStorage';
import {StorageToken} from '../types/token.type';
import { persistor, store } from '../redux/store';
import { Platform } from 'react-native';
// import { cpcrmApi } from '../redux/apis/cpcrm.api';
import { useAppSelector } from '../redux/hooks';

interface AuthContextType {
  isAuthenticated: boolean;
  isGuest: boolean;
  isOnboardingComplete: boolean;
  appLanguage: string | null;
  isSplashSeen: boolean;
  login: (tokens: StorageToken, isGuest: boolean) => void;
  setupFCMToken: (token: string) => void;
  logout: () => void;
  setOnboardingComplete: (status: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let globalLogout: (() => void) | null = null;

export const AuthProvider: React.FC<{children: ReactNode}> = ({children}) => {
  // const [user, setUser] = useState<string | null>(null);
  // const cpId = useAppSelector(state=>state.cp.cpId)

  const {
    value: accessToken,
    setStoredValue: setAccessToken,
    removeStoredValue: removeAccessToken,
  } = useMMKVStorage<string | null>('accessToken', null);

  const {
    setStoredValue: setRefreshToken,
    removeStoredValue: removeRefreshToken,
  } = useMMKVStorage<string | null>('refreshToken', null);

  const {
    value: storedIsAuthenticated,
    setStoredValue: setIsAuthenticated,
    removeStoredValue: removeIsAuthenticated,
  } = useMMKVStorage<boolean | null>('isAuthenticated', false);
  
  const {
    value: storedFCMToken,
    setStoredValue: setFCMToken,
    removeStoredValue: removeFCMToken,
  } = useMMKVStorage<string | null>('FCMToken', null);

  const {
    value: isGuestUser,
    setStoredValue: setIsGuestUser,
    removeStoredValue: removeIsGuestUser,
  } = useMMKVStorage<boolean>('isGuestUser', false);

  const {
    value: isOnboardingComplete,
    setStoredValue: setIsOnboardingComplete,
    removeStoredValue: removeOnboardingComplete,
  } = useMMKVStorage<boolean>('isOnboardingComplete', false);

  const {
    value: appLanguage,
    setStoredValue: setAppLanguage,
    removeStoredValue: removeAppLanguage,
  } = useMMKVStorage<string | null>('APP_LANGUAGE', null);

  const {
    value: isSplashSeen,
    setStoredValue: setIsSplashSeen,
    removeStoredValue: removeIsSplashSeen,
  } = useMMKVStorage<boolean>('SPLASH_SEEN', false);

  // const {
  //   value: storedCpID,
  //   setStoredValue: setCpID,
  //   removeStoredValue: removeCpID,
  // } = useMMKVStorage<boolean | null>('cpID', false);

  const isAuthenticated = Boolean(storedIsAuthenticated);
  const isGuest = Boolean(isGuestUser);
  const isOnboardingDone = Boolean(isOnboardingComplete);

  useEffect(() => {
    setIsAuthenticated(!!accessToken);
  }, [accessToken, setIsAuthenticated]);

  useEffect(()=>{
    console.log("GUEST USER VAL:UE CHANGED", isGuestUser)
  }, [isGuestUser, setIsGuestUser])

  useEffect(()=>{
    console.log("Onboarding USER VAL:UE CHANGED", isOnboardingComplete)
  }, [isOnboardingComplete, setIsOnboardingComplete])

  // ✅ Login function: Stores user + tokens
  const login = async (tokens: StorageToken, isGuest: boolean) => {
    const {accessToken, refreshToken} = tokens;
    await setAccessToken(accessToken);
    await setRefreshToken(refreshToken ? refreshToken : '');
    await setIsAuthenticated(true);
    await setIsGuestUser(isGuest);
  };

  const setOnboardingComplete = async (status: boolean) => {
    await setIsOnboardingComplete(status);
  };

  const setupFCMToken = async(token: string) => {
    await setFCMToken(token);
  }

  // ✅ Logout function: Clears user + tokens
  const logout = async () => {
    // storage.clearAll();
    
    // await store.dispatch(cpcrmApi.endpoints.unregisterDevice.initiate({
    //   cpId, 
    //   fcmToken: storedFCMToken
    // }))

    store.dispatch({ type: 'RESET_APP' }); // Reset redux state
    await persistor.purge();
    await clearMMKVStorage()

    removeAccessToken();
    removeRefreshToken();
    removeIsAuthenticated();
    removeIsGuestUser();
    removeOnboardingComplete();
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Optional: trigger a hard reset of the app if needed
    if (Platform.OS === 'ios') {
      // RNExitApp.exitApp();
    } else {
      // BackHandler.exitApp();
    }
  };

  useEffect(() => {
    globalLogout = logout;
  }, []);

  return (
    <AuthContext.Provider 
      value={{
        isAuthenticated, 
        isGuest, 
        isOnboardingComplete: isOnboardingDone,
        appLanguage: appLanguage || null,
        isSplashSeen: isSplashSeen || false,
        login, 
        logout, 
        setupFCMToken,
        setOnboardingComplete
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const triggerLogout = () => {
  if (globalLogout) {
    globalLogout();
  }
};
