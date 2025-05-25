import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/LoginScreen';
import LanguageScreen from '../screens/auth/LanguageScreen';
import { AuthStackParamList } from '../types/auth-stack-param.type';
import { storage } from '../hooks/useMMKVStorage';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const LANGUAGE_KEY = 'APP_LANGUAGE';

const AuthNavigator = () => {
  const [initialRoute, setInitialRoute] = useState<'LanguageScreen' | 'LoginScreen' | null>(null);

  useEffect(() => {
    const lang = storage.getString(LANGUAGE_KEY);
    setInitialRoute(lang ? 'LoginScreen' : 'LanguageScreen');
  }, []);

  if (!initialRoute) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>
      <Stack.Screen name="LanguageScreen" component={LanguageScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
