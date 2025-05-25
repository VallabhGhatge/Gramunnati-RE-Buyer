import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  LoginScreen: undefined;
  LanguageScreen: undefined;
};

export type AuthNavigationProps = NativeStackNavigationProp<AuthStackParamList>;