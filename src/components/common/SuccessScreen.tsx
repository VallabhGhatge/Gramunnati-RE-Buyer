import React from 'react';
import { View, StyleSheet, Dimensions, ImageBackground, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import Typography from '../ui/Typography';
import Button from '../ui/Button';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import SuccessIcon from '../../assets/icons/SuccessIcon';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import { storage } from '../../hooks/useMMKVStorage';
import { useGetOnboardingStatusQuery, useLazyGetOnboardingStatusQuery } from '../../redux/apis/auth.api';

const { width, height } = Dimensions.get('window');

const SuccessScreen: React.FC = () => {
  useGetOnboardingStatusQuery();
  const route = useRoute();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();
  const { title, subtitle, buttonText, token } = route.params as {
    title: string;
    subtitle?: string;
    buttonText: string;
    token?:any
  };

  const svgHeight = Platform.OS === 'android' ? height + 60 : height;
  const svgWidth = Platform.OS === 'android' ? width + 60 : width;
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* SVG Radial Gradient Background */}
      <Svg
        height={svgHeight}
        width={svgWidth}
        style={[StyleSheet.absoluteFill, { left: Platform.OS === 'android' ? -50 : 0 }]}
      >
        <Defs>
          <RadialGradient
            id="grad"
            cx="50%"
            cy="3%"
            rx={Platform.OS === 'android' ? "300%" : "262.95%"}
            ry={Platform.OS === 'android' ? "100%" : "98.855%"}
            fx="50%"
            fy="0%"
          >
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="5%" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="65%" stopColor="#A9D600" stopOpacity="1" />
            <Stop offset="100%" stopColor="#014a1e" stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={svgWidth} height={svgHeight} fill="url(#grad)" />
      </Svg>
      {/* Grain Overlay */}
      <ImageBackground
        source={require('../../assets/Grain.png')}
        style={StyleSheet.absoluteFill}
        imageStyle={{ resizeMode: 'cover', opacity: 0.55 }}
      >
        {/* Main Content */}
        <View style={styles.contentContainer}>
          <View style={styles.iconWrapper}>
            <SuccessIcon />
          </View>
          <Typography variant="displaySm" style={styles.title}>{t(title)}</Typography>
          {subtitle && <Typography variant="textSm" style={styles.subtitle}>{t(subtitle)}</Typography>}
        </View>
        <View style={[styles.buttonContainer, { paddingBottom: 32 + insets.bottom }]}>
          <Button 
            title={t(buttonText)} 
            onPress={() => {
              storage.set('accessToken', token);
              // navigation.reset({
              //   index: 0,
              //   routes: [{ name: 'ProfileSetupScreen' }],
              // });
            }} 
            style={styles.button} 
          />
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  buttonContainer: {
    padding: 24,
    paddingBottom: 32,
  },
  iconWrapper: {
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultIconBg: {
    backgroundColor: theme.colors.gray[900],
    borderRadius: 24,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginVertical: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 32,
    color: theme.colors.gray[900],
    fontWeight: 500
  },
  button: {
    width: '100%',
  },
});

export default SuccessScreen; 