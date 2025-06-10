import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import MainNavigator from './MainNavigator';
import AuthNavigator from './AuthNavigator';
import { navigationRef } from '../utils/NavigationService';

const AppNavigator = () => {
  const { isAuthenticated, isGuestUser, isOnboardingComplete} = useAuth();

  useEffect(()=>{
    console.log("1.", isAuthenticated,"2. ", isGuestUser, "3.", isOnboardingComplete)
  },[isAuthenticated, isGuestUser, isOnboardingComplete])
  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        console.log('Navigation is ready');
      }}
    > 
      {(isAuthenticated && isGuestUser) || (isAuthenticated && !isGuestUser && isOnboardingComplete) ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default AppNavigator;