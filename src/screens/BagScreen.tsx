import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
  RefreshControl,
  Dimensions,
  Modal
} from 'react-native';
import { SafeAreaView as SafeAreaViewProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import CartIcon from '../assets/icons/CartIcon';
import {
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  useSendOtpMutation,
  useVerifyOtpMutation,
  useUpdateProfileMutation
} from '../redux/apis/auth.api';
import {
  setCartItems,
  setCartSummary,
  updateCartItemQuantity,
  removeCartItem
} from '../redux/slices/cart.slice';
import { RootState } from '../redux/store';
import Button from '../components/ui/Button';
import { Trash2Icon, ChevronUpIcon, ChevronDownIcon } from 'lucide-nativewind';
import StatusModal from '../components/common/StatusModal';
import CommonHeader from '../components/common/CommonHeader';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { GestureHandlerRootView, PanGestureHandler, PanGestureHandlerGestureEvent } from 'react-native-gesture-handler';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Checkbox from '../components/ui/Checkbox';
import { Country } from '../data/countries';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MIN_SHEET_HEIGHT = 280;
const MAX_SHEET_HEIGHT = 420;

const BagScreen = ({ navigation }: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { isGuest, login, setOnboardingComplete } = useAuth();
  
  const [refreshing, setRefreshing] = useState(false);
  const [statusVisible, setStatusVisible] = useState(false);
  const [statusVariant, setStatusVariant] = useState<'success' | 'warning' | 'error'>('success');
  const [statusTitle, setStatusTitle] = useState('');
  const [statusDescription, setStatusDescription] = useState<string | undefined>(undefined);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Guest checkout modal states
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [authStep, setAuthStep] = useState<'phone' | 'otp' | 'details'>('phone');
  const [selectedCountry, setSelectedCountry] = useState<Country>({ name: 'India', dial_code: '+91', code: 'IN' });
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | undefined>(undefined);
  const [agreed, setAgreed] = useState(true);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [userDetails, setUserDetails] = useState({
    firstName: '',
    lastName: '',
    email: '',
    addressLine1: '',
    state: '',
    city: '',
    postalCode: ''
  });

  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();
  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyOtpMutation();
  const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();

  const translateY = useSharedValue(0);
  const sheetHeight = useSharedValue(MIN_SHEET_HEIGHT);
  const startHeight = useSharedValue(MIN_SHEET_HEIGHT);

  const { data: cartData, isLoading, refetch } = useGetCartQuery();
  const [updateCartItem, { isLoading: isUpdating }] = useUpdateCartItemMutation();
  const [removeFromCart, { isLoading: isRemoving }] = useRemoveFromCartMutation();

  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalItems = useSelector((state: RootState) => state.cart.totalItems);
  const totalPrice = useSelector((state: RootState) => state.cart.totalPrice);
  const subTotal = useSelector((state: RootState) => state.cart.subTotal);
  const finalSubTotal = useSelector((state: RootState) => state.cart.finalSubTotal);
  const totalSaved = useSelector((state: RootState) => state.cart.totalSaved);
  const vatPercent = useSelector((state: RootState) => state.cart.vatPercent);
  const vatAmount = useSelector((state: RootState) => state.cart.vatAmount);
  const shippingFee = useSelector((state: RootState) => state.cart.shippingFee);
  const platformFee = useSelector((state: RootState) => state.cart.platformFee);
  const handlingFee = useSelector((state: RootState) => state.cart.handlingFee);
  const total = useSelector((state: RootState) => state.cart.total);
  const finalTotal = useSelector((state: RootState) => state.cart.finalTotal);

  useEffect(() => {
    if (cartData?.r?.data?.items) {
      const transformedItems = cartData.r.data.items.map((item: any) => {
        // Check if it's a combo or regular product
        if (item.itemType === 'combo' && item.combo) {
          return {
            id: item.cartItemId,
            userId: 0,
            comboId: item.combo.id,
            quantity: item.quantity,
            createdAt: '',
            updatedAt: '',
            createdBy: null,
            itemType: 'combo' as const,
            productName: item.combo.name,
            variantName: `${item.combo.items?.length || 0} Items`,
            price: item.combo.finalPrice,
            originalPrice: item.combo.originalPrice,
            savedAmount: item.savedAmount,
            discountPercentage: item.combo.discountPercentage,
            imageUrl: item.combo.files?.[0]?.url || 
                     item.combo.items?.[0]?.product?.files?.[0]?.url || 
                     'https://via.placeholder.com/100',
            comboItems: item.combo.items
          };
        } else {
          // Regular product item
          return {
            id: item.cartItemId,
            userId: 0,
            variantId: item.variant?.id,
            quantity: item.quantity,
            createdAt: '',
            updatedAt: '',
            createdBy: null,
            itemType: 'product' as const,
            productName: item.product?.name,
            variantName: item.variant?.name,
            price: item.variant?.finalPrice,
            imageUrl: item.variant?.files?.[0]?.url || item.product?.files?.[0]?.url || 'https://via.placeholder.com/100'
          };
        }
      });
      dispatch(setCartItems(transformedItems));

      // Set cart summary from API
      dispatch(setCartSummary({
        totalQuantity: cartData.r.data.totalQuantity,
        subTotal: cartData.r.data.subTotal,
        finalSubTotal: cartData.r.data.finalSubTotal,
        total: cartData.r.data.total,
        finalTotal: cartData.r.data.finalTotal,
        totalSaved: cartData.r.data.totalSaved,
        vatPercent: cartData.r.data.vatPercent,
        vatAmount: cartData.r.data.vatAmount,
        shippingFee: cartData.r.data.shippingFee,
        platformFee: cartData.r.data.platformFee,
        handlingFee: cartData.r.data.handlingFee
      }));
    }
  }, [cartData, dispatch]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const handleQuantityChange = async (variantId: number, newQuantity: number) => {
    // Find the cart item by variantId to get the server cartItemId
    const cartItem = cartItems.find(item => item.variantId === variantId);
    if (!cartItem) {
      console.error('Cart item not found for variantId:', variantId);
      return;
    }

    if (newQuantity <= 0) {
      handleRemoveItem(variantId, cartItem.id);
      return;
    }

    try {
      const result = await updateCartItem({
        cartItemId: variantId,
        quantity: newQuantity
      }).unwrap();

      if (result.s.s) {
        // Ensure summary reflects backend calculations
        await refetch();
      }
    } catch (error) {
      console.error('Failed to update cart item:', error);
      setStatusVariant('error');
      setStatusTitle(t('bag.failedToUpdate'));
      setStatusDescription(t('newAddress.pleaseTryAgain'));
      setStatusVisible(true);
    }
  };

  const handleRemoveItem = async (variantId: number, cartItemId: any) => {
    const result = await removeFromCart(
      variantId
    ).unwrap();
    dispatch(removeCartItem(cartItemId));
    await refetch();
  };

  const toggleSheet = () => {
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);
    sheetHeight.value = withSpring(
      newExpanded ? MAX_SHEET_HEIGHT : MIN_SHEET_HEIGHT,
      {
        damping: 50,
        stiffness: 300,
      }
    );
  };

  const onGestureEvent = (event: PanGestureHandlerGestureEvent) => {
    'worklet';
    const { translationY, velocityY, state } = event.nativeEvent;
    
    if (state === 1) { // BEGIN state
      startHeight.value = sheetHeight.value;
    } else if (state === 2 || state === 4) { // ACTIVE or UNDETERMINED state
      const newHeight = startHeight.value - translationY;
      if (newHeight >= MIN_SHEET_HEIGHT && newHeight <= MAX_SHEET_HEIGHT) {
        sheetHeight.value = newHeight;
      }
    } else if (state === 5) { // END state
      const currentHeight = sheetHeight.value;
      
      if (velocityY < -500 || currentHeight > (MIN_SHEET_HEIGHT + MAX_SHEET_HEIGHT) / 2) {
        sheetHeight.value = withSpring(MAX_SHEET_HEIGHT, {
          damping: 50,
          stiffness: 300,
        });
        runOnJS(setIsExpanded)(true);
      } else {
        sheetHeight.value = withSpring(MIN_SHEET_HEIGHT, {
          damping: 50,
          stiffness: 300,
        });
        runOnJS(setIsExpanded)(false);
      }
    }
  };

  const animatedSheetStyle = useAnimatedStyle(() => {
    return {
      height: sheetHeight.value,
    };
  });

  const renderCartItem = (item: any) => (
    <View key={item.id} style={styles.cartItem}>
      <Image source={{ uri: item.imageUrl }} style={styles.productImage} />
      <View style={styles.itemDetails}>
        <View style={styles.itemHeader}>
          <Typography variant="textMd" style={styles.productName}>
            {item.productName}
          </Typography>
          {item.itemType === 'combo' && (
            <View style={styles.comboBadge}>
              <Typography variant="textXs" style={styles.comboBadgeText}>
                COMBO
              </Typography>
            </View>
          )}
        </View>
        <Typography variant="textSm" style={styles.variantName}>
          {item.variantName}
        </Typography>
        {item.itemType === 'combo' && item.savedAmount > 0 && (
          <Typography variant="textXs" style={styles.savedText}>
            You save ₹{item.savedAmount} ({item.discountPercentage}% off)
          </Typography>
        )}
        <View style={styles.priceRow}>
          <Typography variant="textMd" style={styles.price}>
            ₹{item.price}
          </Typography>
          {item.itemType === 'combo' && item.originalPrice && item.originalPrice !== item.price && (
            <Typography variant="textSm" style={styles.originalPriceText}>
              ₹{item.originalPrice}
            </Typography>
          )}
        </View>
      </View>
      <View style={{ gap: 12 }}>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.itemType === 'combo' ? item.comboId : item.variantId, item.id)}
          disabled={isRemoving}
        >
          <Trash2Icon color={'red'} size={18} />
        </TouchableOpacity>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleQuantityChange(item.itemType === 'combo' ? item.comboId : item.variantId, item.quantity - 1)}
            disabled={isUpdating}
          >
            <Typography variant="textLg" style={styles.quantityButtonText}>-</Typography>
          </TouchableOpacity>
          <View style={styles.quantityDisplay}>
            <Typography variant="textMd" style={styles.quantityText}>
              {item.quantity}
            </Typography>
          </View>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleQuantityChange(item.itemType === 'combo' ? item.comboId : item.variantId, item.quantity + 1)}
            disabled={isUpdating}
          >
            <Typography variant="textLg" style={styles.quantityButtonText}>+</Typography>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderEmptyCart = () => (
    <View style={styles.emptyCartContainer}>
      <View style={styles.emptyIcon}>
        <CartIcon width={58} height={52} />
      </View>
      <Typography variant="textXl" style={styles.emptyCartTitle}>
        {t('bag.emptyCart')}
      </Typography>
      <Typography variant="textSm" style={styles.emptyCartSubtitle}>
        {t('bag.addProducts')}
      </Typography>
      <Button
        variant='outline'
        title={t('bag.shopNow')}
        onPress={() => navigation.navigate('Home')}
      >
      </Button>
    </View>
  );

  // Guest authentication handlers
  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 10) {
      setPhoneError(t('auth.phoneNumberMustBe10Digits'));
    } else {
      setPhoneError(undefined);
    }
    setPhone(cleaned);
  };

  const handleSendOtp = async () => {
    try {
      const formattedPhone = `${selectedCountry.dial_code}${phone}`;
      const response = await sendOtp(formattedPhone).unwrap();
      
      if (response.s.s) {
        setAuthStep('otp');
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const formattedPhone = `${selectedCountry.dial_code}${phone}`;
      console.log('🔵 Guest Checkout - Verifying OTP for:', formattedPhone);
      
      const response = await verifyOtp({
        phone: formattedPhone,
        otp
      }).unwrap();
      
      console.log('✅ Guest Checkout - OTP Verify Response:', response);
      
      if (response.s.s) {
        // Check if user needs to complete profile
        if (response.r.data.message === 'OTP verified successfully' || !response.r.data.access_token) {
          console.log('📝 Guest Checkout - New user, needs to complete profile');
          setAuthStep('details');
        } else {
          // User already exists, convert guest to registered buyer
          console.log('✅ Guest Checkout - Existing user, converting guest to buyer');
          console.log('🔑 New Access Token:', response.r.data.access_token);
          
          await login({
            accessToken: response.r.data.access_token,
            refreshToken: '' // verifyOtp response doesn't include refresh_token
          }, false); // false = not a guest anymore
          
          // Onboarding status will be automatically determined by MainNavigator based on getMe response
          // No need to set it manually here since we don't know if user has completed profile
          
          setShowGuestModal(false);
          
          // Show success message
          Alert.alert('Success', 'Welcome back! You can now proceed with your order.', [
            {
              text: 'OK',
              onPress: () => navigation.navigate('AddressSelectionScreen', {
                cartSummary: {
                  subTotal,
                  finalSubTotal,
                  totalSaved,
                  vatPercent,
                  vatAmount,
                  shippingFee,
                  platformFee,
                  handlingFee,
                  total,
                  finalTotal,
                  totalItems
                }
              })
            }
          ]);
        }
      }
    } catch (error: any) {
      console.error('❌ Guest Checkout - Error verifying OTP:', error);
      setOtpError(error?.data?.s?.m || 'Invalid OTP. Please try again.');
    }
  };

  const handleCompleteProfile = async () => {
    try {
      console.log('📝 Guest Checkout - Completing profile for new user');
      
      const response = await updateProfile({
        first_name: userDetails.firstName,
        last_name: userDetails.lastName,
        email: userDetails.email,
        address_line_1: userDetails.addressLine1,
        state: userDetails.state,
        city: userDetails.city,
        postal_code: userDetails.postalCode,
        selected_language: 'en'
      }).unwrap();
      
      console.log('✅ Guest Checkout - Profile Update Response:', response);
      
      if (response.s.s) {
        // Get the refresh_token from the user object
        const newRefreshToken = response.r.data.user.refresh_token;
        
        console.log('🔑 Guest Checkout - Converting to registered buyer with new token');
        
        // Update auth context: convert guest to registered buyer
        // Use refresh_token as both access and refresh for now
        await login({
          accessToken: newRefreshToken,
          refreshToken: newRefreshToken
        }, false); // false = not a guest anymore, now a registered buyer
        
        // Mark user as onboarded since they just completed profile
        await setOnboardingComplete(true);
        
        setShowGuestModal(false);
        
        // Refetch cart to ensure it's linked to the new user account
        await refetch();
        
        // Show success message
        Alert.alert('Success', 'Registration completed successfully! Your cart has been saved.', [
          {
            text: 'Continue to Checkout',
            onPress: () => navigation.navigate('AddressSelectionScreen', {
              cartSummary: {
                subTotal,
                finalSubTotal,
                totalSaved,
                vatPercent,
                vatAmount,
                shippingFee,
                platformFee,
                handlingFee,
                total,
                finalTotal,
                totalItems
              }
            })
          }
        ]);
      }
    } catch (error: any) {
      console.error('❌ Guest Checkout - Error completing profile:', error);
      Alert.alert('Error', error?.data?.s?.m || 'Failed to complete registration. Please try again.');
    }
  };

  const handleProceedToCheckout = () => {
    if (isGuest) {
      // Show guest checkout modal
      setShowGuestModal(true);
      setAuthStep('phone');
    } else {
      // Proceed to checkout normally
      navigation.navigate('AddressSelectionScreen', {
        cartSummary: {
          subTotal,
          finalSubTotal,
          totalSaved,
          vatPercent,
          vatAmount,
          shippingFee,
          platformFee,
          handlingFee,
          total,
          finalTotal,
          totalItems
        }
      });
    }
  };

  const renderGuestAuthModal = () => (
    <Modal
      visible={showGuestModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowGuestModal(false)}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowGuestModal(false)}>
            <BackIcon />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.modalTitle}>
            {authStep === 'phone' && 'Sign Up to Continue'}
            {authStep === 'otp' && 'Verify OTP'}
            {authStep === 'details' && 'Complete Profile'}
          </Typography>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {authStep === 'phone' && (
            <>
              <Typography variant="textMd" style={styles.modalSubtitle}>
                Please sign up to proceed with your order
              </Typography>
              
              <Typography variant="textSm" style={styles.inputLabel}>
                {t('auth.phoneNumber')}
              </Typography>
              <Input
                type='phonenumber'
                value={phone}
                onChangeText={handlePhoneChange}
                onCountryChange={setSelectedCountry}
                placeholder={t('auth.enterNumber')}
                error={phoneError}
              />

              <View style={styles.checkboxRow}>
                <Checkbox
                  checked={agreed}
                  onChange={setAgreed}
                  style={{ marginRight: 6 }}
                />
                <Typography variant="textXs" style={styles.agreeText}>
                  {t('auth.byLoggingIn')} <Text style={styles.link}>{t('common.termsAndConditions')}</Text> {t('common.or')} <Text style={styles.link}>{t('common.privacyPolicy')}</Text>
                </Typography>
              </View>

              <Button
                title={t('auth.getOtp')}
                onPress={handleSendOtp}
                disabled={phone.length !== 10 || !agreed || isSendingOtp}
                loading={isSendingOtp}
              />
            </>
          )}

          {authStep === 'otp' && (
            <>
              <Typography variant="textMd" style={styles.modalSubtitle}>
                Enter the OTP sent to {selectedCountry.dial_code}{phone}
              </Typography>
              
              <Typography variant="textSm" style={styles.inputLabel}>
                OTP
              </Typography>
              <Input
                value={otp}
                onChangeText={(text) => {
                  const cleaned = text.replace(/[^0-9]/g, '').slice(0, 6);
                  setOtp(cleaned);
                  setOtpError(undefined);
                }}
                placeholder="Enter 6-digit OTP"
                keyboardType="numeric"
                error={otpError}
              />

              <Button
                title="Verify OTP"
                onPress={handleVerifyOtp}
                disabled={otp.length !== 6 || isVerifyingOtp}
                loading={isVerifyingOtp}
              />

              <TouchableOpacity onPress={handleSendOtp} style={{ marginTop: 16, alignItems: 'center' }}>
                <Typography variant="textSm" style={{ color: theme.colors.primary[600] }}>
                  Resend OTP
                </Typography>
              </TouchableOpacity>
            </>
          )}

          {authStep === 'details' && (
            <>
              <Typography variant="textMd" style={styles.modalSubtitle}>
                Complete your profile to continue
              </Typography>
              
              <Typography variant="textSm" style={styles.inputLabel}>First Name *</Typography>
              <Input
                value={userDetails.firstName}
                onChangeText={(text) => setUserDetails(prev => ({ ...prev, firstName: text }))}
                placeholder="Enter first name"
              />

              <Typography variant="textSm" style={styles.inputLabel}>Last Name *</Typography>
              <Input
                value={userDetails.lastName}
                onChangeText={(text) => setUserDetails(prev => ({ ...prev, lastName: text }))}
                placeholder="Enter last name"
              />

              <Typography variant="textSm" style={styles.inputLabel}>Email *</Typography>
              <Input
                value={userDetails.email}
                onChangeText={(text) => setUserDetails(prev => ({ ...prev, email: text }))}
                placeholder="Enter email"
                keyboardType="email-address"
              />

              <Typography variant="textSm" style={styles.inputLabel}>Address *</Typography>
              <Input
                value={userDetails.addressLine1}
                onChangeText={(text) => setUserDetails(prev => ({ ...prev, addressLine1: text }))}
                placeholder="Enter address"
              />

              <Typography variant="textSm" style={styles.inputLabel}>State *</Typography>
              <Input
                value={userDetails.state}
                onChangeText={(text) => setUserDetails(prev => ({ ...prev, state: text }))}
                placeholder="Enter state"
              />

              <Typography variant="textSm" style={styles.inputLabel}>City *</Typography>
              <Input
                value={userDetails.city}
                onChangeText={(text) => setUserDetails(prev => ({ ...prev, city: text }))}
                placeholder="Enter city"
              />

              <Typography variant="textSm" style={styles.inputLabel}>Postal Code *</Typography>
              <Input
                value={userDetails.postalCode}
                onChangeText={(text) => {
                  const cleaned = text.replace(/[^0-9]/g, '').slice(0, 6);
                  setUserDetails(prev => ({ ...prev, postalCode: cleaned }));
                }}
                placeholder="Enter postal code"
                keyboardType="numeric"
              />

              <Button
                title="Complete Registration"
                onPress={handleCompleteProfile}
                disabled={
                  !userDetails.firstName ||
                  !userDetails.lastName ||
                  !userDetails.email ||
                  !userDetails.addressLine1 ||
                  !userDetails.state ||
                  !userDetails.city ||
                  !userDetails.postalCode ||
                  isUpdatingProfile
                }
                loading={isUpdatingProfile}
                style={{ marginTop: 8 }}
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  if (isLoading) {
    return (
      <SafeAreaViewProvider style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Typography variant="textLg">{t('bag.loadingCart')}</Typography>
        </View>
      </SafeAreaViewProvider>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaViewProvider style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <BackIcon />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('bag.myBag')}
          </Typography>
          <View style={styles.headerRight} />
        </View>

        {cartItems.length === 0 ? (
          renderEmptyCart()
        ) : (
          <>
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={{ paddingBottom: MIN_SHEET_HEIGHT + 20 }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
              }
            >
              <View style={styles.cartItemsContainer}>
                {cartItems.map(renderCartItem)}
              </View>
            </ScrollView>

            {/* Draggable Bottom Sheet - Cart Summary */}
            <PanGestureHandler onGestureEvent={onGestureEvent}>
              <Animated.View style={[styles.cartSummary, animatedSheetStyle]}>
                {/* Drag Handle */}
                <TouchableOpacity onPress={toggleSheet} style={styles.dragHandleContainer}>
                  <View style={styles.dragHandle} />
                  <View style={styles.headerRow}>
                    <Typography variant="textSm" style={{ fontWeight: '600' }}>{t('bag.orderSummary')}</Typography>
                    {isExpanded ? (
                      <ChevronDownIcon size={20} color={theme.colors.gray[600]} />
                    ) : (
                      <ChevronUpIcon size={20} color={theme.colors.gray[600]} />
                    )}
                  </View>
                </TouchableOpacity>

                <ScrollView 
                  style={styles.summaryContent}
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                >
                  <View style={styles.summaryRow}>
                    <Typography variant="textMd" style={styles.summaryLabel}>{t('bag.quantity')}</Typography>
                    <Typography variant="textMd" style={styles.totalPrice}>{totalItems} {t('bag.items')}</Typography>
                  </View>
                  <View style={styles.summaryRow}>
                    <Typography variant="textMd" style={styles.summaryLabel}>{t('bag.subTotal')}</Typography>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      {subTotal !== finalSubTotal && (
                        <Typography variant="textSm" style={[styles.totalPrice, { textDecorationLine: 'line-through', color: theme.colors.gray[400] }]}>
                          ₹ {subTotal.toLocaleString()}
                        </Typography>
                      )}
                      <Typography variant="textMd" style={styles.totalPrice}>₹ {finalSubTotal.toLocaleString()}</Typography>
                    </View>
                  </View>
                  {totalSaved > 0 && (
                    <View style={styles.summaryRow}>
                      <Typography variant="textMd" style={[styles.summaryLabel, { color: theme.colors.success[600] }]}>Total Saved</Typography>
                      <Typography variant="textMd" style={[styles.totalPrice, { color: theme.colors.success[600] }]}>- ₹ {totalSaved.toLocaleString()}</Typography>
                    </View>
                  )}
                  {/* {vatAmount > 0 && (
                    <View style={styles.summaryRow}>
                      <Typography variant="textMd" style={styles.summaryLabel}>
                        {t('bag.vat')} {vatPercent > 0 && `(${vatPercent}%)`}
                      </Typography>
                      <Typography variant="textMd" style={styles.totalPrice}>₹ {vatAmount.toLocaleString()}</Typography>
                    </View>
                  )} */}
                  {platformFee > 0 && (
                    <View style={styles.summaryRow}>
                      <Typography variant="textMd" style={styles.summaryLabel}>Platform Fee</Typography>
                      <Typography variant="textMd" style={styles.totalPrice}>₹ {platformFee.toLocaleString()}</Typography>
                    </View>
                  )}
                  {/* {handlingFee > 0 && (
                    <View style={styles.summaryRow}>
                      <Typography variant="textMd" style={styles.summaryLabel}>Handling Fee</Typography>
                      <Typography variant="textMd" style={styles.totalPrice}>₹ {handlingFee.toLocaleString()}</Typography>
                    </View>
                  )} */}
                  <View style={[styles.summaryRow, { marginBottom: 20 }]}>
                    <Typography variant="textMd" style={styles.summaryLabel}>{t('bag.shippingFee')}</Typography>
                    <Typography variant="textMd" style={styles.totalPrice}>₹ {shippingFee.toLocaleString()}</Typography>
                  </View>
                  <View style={[styles.summaryRow, { marginBottom: 16 }]}>
                    <Typography variant="textMd" style={{ color: theme.colors.gray[800], fontWeight: '700' }}>{t('bag.total')}</Typography>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      {total !== finalTotal && (
                        <Typography variant="textSm" style={{ textDecorationLine: 'line-through', color: theme.colors.gray[400], fontWeight: '600' }}>
                          ₹ {total.toLocaleString()}
                        </Typography>
                      )}
                      <Typography variant="textMd" style={{ fontWeight: '700' }}>₹ {finalTotal.toLocaleString()}</Typography>
                    </View>
                  </View>
                </ScrollView>

                <TouchableOpacity
                  style={styles.checkoutButton}
                  onPress={handleProceedToCheckout}
                >
                  <Typography variant="textMd" style={styles.checkoutButtonText}>
                    {t('bag.proceedToCheckout')}
                  </Typography>
                </TouchableOpacity>
              </Animated.View>
            </PanGestureHandler>
          </>
        )}
        <StatusModal
          visible={statusVisible}
          variant={statusVariant}
          title={statusTitle}
          description={statusDescription}
          primaryText={t('bag.finish')}
          onPrimary={() => setStatusVisible(false)}
          onClose={() => setStatusVisible(false)}
        />
        {renderGuestAuthModal()}
      </SafeAreaViewProvider>
    </GestureHandlerRootView>
  );
};

export default BagScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.gray[50],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  backButton: {
    padding: 4,
    marginRight: 12
  },
  headerTitle: {
    fontWeight: '700',
    color: theme.colors.gray[900],
  },
  headerRight: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  cartItemsContainer: {
    padding: 16,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: theme.colors.gray[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[100],
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  productName: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  comboBadge: {
    backgroundColor: theme.colors.primary[100],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  comboBadgeText: {
    color: theme.colors.primary[700],
    fontWeight: '600',
    fontSize: 10,
  },
  variantName: {
    color: theme.colors.gray[500],
    marginBottom: 4,
    fontWeight: 400
  },
  savedText: {
    color: theme.colors.success[600],
    fontWeight: '500',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontWeight: '600',
    color: theme.colors.primary[600],
  },
  originalPriceText: {
    textDecorationLine: 'line-through',
    color: theme.colors.gray[400],
    fontWeight: '400',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: theme.colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  quantityButtonText: {
    color: theme.colors.gray[700],
    fontWeight: '600',
  },
  quantityDisplay: {
    minWidth: 40,
    height: 32,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  quantityText: {
    color: theme.colors.gray[900],
    fontWeight: '600',
  },
  removeButton: {
    alignItems: 'flex-end'
  },
  removeButtonText: {
    color: theme.colors.error[600],
    fontWeight: '500',
  },
  emptyCartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyCartTitle: {
    fontWeight: '600',
    color: theme.colors.gray[900],
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyCartSubtitle: {
    color: theme.colors.gray[500],
    marginBottom: 24,
    textAlign: 'center',
  },
  shopNowButton: {
    backgroundColor: theme.colors.primary[600],
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  shopNowButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  cartSummary: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.gray[300],
    borderRadius: 2,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
  },
  summaryContent: {
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingLeft: 4
  },
  summaryLabel: {
    color: theme.colors.gray[500],
    fontWeight: '500'
  },
  totalPrice: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  checkoutButton: {
    backgroundColor: theme.colors.primary[600],
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 22
  },
  checkoutButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  modalTitle: {
    fontWeight: '700',
    color: theme.colors.gray[900],
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalSubtitle: {
    color: theme.colors.gray[600],
    marginBottom: 24,
  },
  inputLabel: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 16,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  agreeText: {
    color: theme.colors.gray[500],
    flex: 1,
    flexWrap: 'wrap',
    fontWeight: 500,
  },
  link: {
    color: theme.colors.primary[600],
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
}); 