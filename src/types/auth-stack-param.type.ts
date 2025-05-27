import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  LoginScreen: undefined;
  LanguageScreen: undefined;
  SplashScreen1: undefined;
  SplashScreen2: undefined;
  SwipeableSplashScreen:undefined
  OtpScreen: { phone: string };
  SuccessScreen: {
    title: string;
    subtitle?: string;
    buttonText: string;
  };
  ProfileSetupScreen: undefined;
};

export type AuthNavigationProps = NativeStackNavigationProp<AuthStackParamList>;