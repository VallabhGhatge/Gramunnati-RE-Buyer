import React from 'react';
import { View, StyleSheet, Dimensions, ImageBackground, Platform } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import { useRoute, useNavigation } from '@react-navigation/native';
import { CommonActions } from '@react-navigation/native';
import SuccessBadgeIcon from '../assets/icons/SuccessBadgeIcon';
import WarningBadgeIcon from '../assets/icons/WarningBadgeIcon';
import ErrorBadgeIcon from '../assets/icons/ErrorBadgeIcon';
import theme from '../theme';
import { useTranslation } from 'react-i18next';
import SuccessIcon from '../assets/icons/SuccessIcon';

const { width, height } = Dimensions.get('window');

type OrderStatusVariant = 'success' | 'warning' | 'error';

interface OrderStatusParams {
  variant: OrderStatusVariant;
  title: string;
  orderNumber?: string;
  estimatedDelivery?: string;
  phoneNumber?: string;
  message?: string;
}

const OrderStatusScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { t } = useTranslation();
  
  const { 
    variant = 'success',
    title,
    orderNumber,
    estimatedDelivery,
    phoneNumber,
    message 
  } = route.params as OrderStatusParams;

  const svgHeight = Platform.OS === 'android' ? height + 60 : height;
  const svgWidth = Platform.OS === 'android' ? width + 60 : width;

  // Define gradient colors based on variant
  const getGradientColors = () => {
    switch (variant) {
      case 'success':
        return {
          stops: [
            { offset: '0%', color: '#FFFFFF', opacity: 1 },
            { offset: '5%', color: '#FFFFFF', opacity: 1 },
            { offset: '65%', color: '#A9D600', opacity: 1 },
            { offset: '100%', color: '#014a1e', opacity: 1 }
          ]
        };
      case 'warning':
        return {
          stops: [
            { offset: '0%', color: '#FFFFFF', opacity: 1 },
            { offset: '5%', color: '#FFFFFF', opacity: 1 },
            { offset: '65%', color: '#FDB022', opacity: 1 },
            { offset: '100%', color: '#B54708', opacity: 1 }
          ]
        };
      case 'error':
        return {
          stops: [
            { offset: '0%', color: '#FFFFFF', opacity: 1 },
            { offset: '5%', color: '#FFFFFF', opacity: 1 },
            { offset: '65%', color: '#F97066', opacity: 1 },
            { offset: '100%', color: '#7A271A', opacity: 1 }
          ]
        };
    }
  };

  const renderIcon = () => {
    const iconSize = 100;
    switch (variant) {
      case 'success':
        return <SuccessBadgeIcon width={iconSize} height={iconSize} />;
      case 'warning':
        return <WarningBadgeIcon width={iconSize} height={iconSize} />;
      case 'error':
        return <ErrorBadgeIcon width={iconSize} height={iconSize} />;
    }
  };

  const handleTrackOrder = () => {
    // Reset Bag stack so success screen is not shown again when returning,
    // then navigate to Orders tab to track the order
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'BagMain' }],
      })
    );
    navigation.getParent()?.navigate('Orders');
  };

  const handleContinueShopping = () => {
    // Reset Bag navigation stack to BagMain and navigate to Home
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'BagMain' }],
      })
    );
    navigation.getParent()?.navigate('Home');
  };

  const gradientColors = getGradientColors();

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
            {gradientColors.stops.map((stop, index) => (
              <Stop
                key={index}
                offset={stop.offset}
                stopColor={stop.color}
                stopOpacity={stop.opacity}
              />
            ))}
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={svgWidth} height={svgHeight} fill="url(#grad)" />
      </Svg>
      
      {/* Grain Overlay */}
      <ImageBackground
        source={require('../assets/Grain.png')}
        style={StyleSheet.absoluteFill}
        imageStyle={{ resizeMode: 'cover', opacity: 0.55 }}
      >
        {/* Main Content */}
        <View style={styles.contentContainer}>
          <View style={styles.iconWrapper}>
            <SuccessIcon />
          </View>
          
          <Typography variant="displaySm" style={styles.title}>
            {title}
          </Typography>
          
          {orderNumber && (
            <Typography variant="textMd" style={styles.orderInfo}>
              {t('orderStatus.orderID')}: {orderNumber}
            </Typography>
          )}
          
          {estimatedDelivery && (
            <Typography variant="textSm" style={styles.deliveryInfo}>
              {t('orderStatus.estimatedDelivery')}: {estimatedDelivery}
            </Typography>
          )}
          
          {phoneNumber && (
            <View style={styles.messageContainer}>
              <Typography variant="textSm" style={styles.messageText}>
                {t('orderStatus.orderDetailsMessage')} {phoneNumber}
              </Typography>
            </View>
          )}
          
          {message && (
            <View style={styles.messageContainer}>
              <Typography variant="textSm" style={styles.messageText}>
                {message}
              </Typography>
            </View>
          )}
        </View>
        
        <View style={styles.buttonContainer}>
          {variant === 'success' && (
            <>
              <Button 
                title={t('orderStatus.trackYourOrder')} 
                onPress={handleTrackOrder} 
                style={styles.button}
                variant="secondary"
              />
              <Button 
                title={t('orderStatus.continueShopping')} 
                onPress={handleContinueShopping} 
                style={[styles.button, styles.primaryButton]}
                variant="primary"
              />
            </>
          )}
          
          {(variant === 'warning' || variant === 'error') && (
            <Button 
              title={t('common.ok')} 
              onPress={handleContinueShopping} 
              style={styles.button}
              variant="primary"
            />
          )}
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
    gap: 12,
    zIndex:1
  },
  iconWrapper: {
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '700',
    color: theme.colors.gray[900],
  },
  orderInfo: {
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  deliveryInfo: {
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500',
    color: theme.colors.gray[700],
  },
  messageContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical:12,
    marginTop: 8,
    maxWidth: '90%',
  },
  messageText: {
    textAlign: 'center',
    color: theme.colors.gray[800],
    fontWeight: '500',
  },
  button: {
    width: '100%',
    zIndex:1
  },
  primaryButton: {
    marginTop: 0,
  },
});

export default OrderStatusScreen;

