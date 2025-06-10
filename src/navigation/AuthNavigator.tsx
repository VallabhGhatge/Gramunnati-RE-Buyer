import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/LoginScreen';
import LanguageScreen from '../screens/auth/LanguageScreen';
import SwipeableSplashScreen from '../screens/auth/SwipeableSplashScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import SuccessScreen from '../components/common/SuccessScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';
import { AuthStackParamList } from '../types/auth-stack-param.type';
import { storage } from '../hooks/useMMKVStorage';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const LANGUAGE_KEY = 'APP_LANGUAGE';
const SPLASH_SEEN_KEY = 'SPLASH_SEEN';

const AuthNavigator = () => {
  const [initialRoute, setInitialRoute] = useState<keyof AuthStackParamList | null>(null);

  useEffect(() => {
    const lang = storage.getString(LANGUAGE_KEY);
    const splashSeen = storage.getBoolean(SPLASH_SEEN_KEY);
    const isAuthenticated = storage.getBoolean('isAuthenticated');
    const isGuestUser= storage.getBoolean('isGuestUser');
    const isOnboardingComplete= storage.getBoolean('isOnboardingComplete');
    if (!lang) {
      setInitialRoute('LanguageScreen');
    } else if (!splashSeen) {
      setInitialRoute('SwipeableSplashScreen');
    } else if(isAuthenticated && !isOnboardingComplete){
      setInitialRoute('ProfileSetupScreen')
    }else{
      setInitialRoute('LoginScreen');
    }
  }, []);

  if (!initialRoute) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>
      <Stack.Screen name="LanguageScreen" component={LanguageScreen} />
      <Stack.Screen name="SwipeableSplashScreen" component={SwipeableSplashScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="OtpScreen" component={OtpScreen} />
      <Stack.Screen name="SuccessScreen" component={SuccessScreen} />
      <Stack.Screen name="ProfileSetupScreen" component={ProfileSetupScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
