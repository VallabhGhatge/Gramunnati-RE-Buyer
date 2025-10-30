import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  Alert,
  Image
} from 'react-native';
import { SafeAreaView as SafeAreaViewProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { CommonActions } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import Button from '../components/ui/Button';
import StatusModal from '../components/common/StatusModal';
import { usePlaceOrderMutation, useGetAddressesQuery } from '../redux/apis/auth.api';
import { clearCart } from '../redux/slices/cart.slice';
import LocationIcon from '../assets/icons/LocationIcon';
import DownArrow from '../assets/icons/DownArrow';
import MobileIcon from '../assets/icons/MobileIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import CardsIcon from '../assets/icons/CardsIcon';
import MoneyIcon from '../assets/icons/MoneyIcon';

interface PaymentScreenProps {
  navigation: any;
  route: any;
}

const PaymentScreen: React.FC<PaymentScreenProps> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { selectedAddressId, cartSummary } = route.params;
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('UPI');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [statusVisible, setStatusVisible] = useState(false);
  const [statusVariant, setStatusVariant] = useState<'success' | 'warning' | 'error'>('success');
  const [statusTitle, setStatusTitle] = useState('');
  const [statusDescription, setStatusDescription] = useState<string | undefined>(undefined);

  const [placeOrder, { isLoading }] = usePlaceOrderMutation();
  const { data: addressesData } = useGetAddressesQuery();
  
  const addresses = addressesData?.r?.data || [];
  const selectedAddress = addresses.find((addr: any) => addr.id === selectedAddressId);

  const paymentMethods = {
    UPI: [
      { id: 'google_pay', name: 'Google Pay', icon: 'GooglePay' },
      { id: 'phonepe', name: 'PhonePe', icon: 'PhonePay' },
      { id: 'paytm', name: 'Paytm', icon: 'Paytm' }
    ],
    WALLET: [
      { id: 'f2c_wallet', name: 'F2C Wallet', icon: 'Wallet' }
    ],
    CARD: [
      { id: 'credit_debit', name: 'Credit / Debit card', icon: 'Cards' }
    ],
    CASH: [
      { id: 'cash_on_delivery', name: 'Cash on delivery', icon: 'Money' }
    ]
  };

  const handlePaymentMethodSelect = (methodId: string) => {
    setSelectedPaymentMethod(methodId);
  };

  const handleSectionToggle = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleChangeLocation = () => {
    navigation.navigate('AddressSelectionScreen', { 
      cartSummary: cartSummary 
    });
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setStatusVariant('error');
      setStatusTitle(t('payment.addressRequired'));
      setStatusDescription(t('payment.pleaseSelectAddress'));
      setStatusVisible(true);
      return;
    }

    if (!selectedPaymentMethod) {
      setStatusVariant('error');
      setStatusTitle(t('payment.paymentMethodRequired'));
      setStatusDescription(t('payment.pleaseSelectPaymentMethod'));
      setStatusVisible(true);
      return;
    }

    try {
      const result = await placeOrder({
        addressId: selectedAddressId,
        paymentMethod: selectedPaymentMethod,
        shippingFee: cartSummary?.shippingFee || 80
      }).unwrap();

      if (result.s.s) {
        setStatusVariant('success');
        setStatusTitle(t('payment.orderPlacedSuccessfully'));
        setStatusDescription(`${t('payment.orderNumber')}: ${result.r.data[0]?.orderNumber}`);
        setStatusVisible(true);

        // Clear the cart
        dispatch(clearCart());

        // Navigate to orders screen after successful order and reset Bag stack
        setTimeout(() => {
          // Reset Bag navigation stack to BagMain
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'BagMain' }],
            })
          );
          // Navigate to Orders tab
          navigation.getParent()?.navigate('Orders');
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to place order:', error);
      setStatusVariant('error');
      setStatusTitle(t('payment.failedToPlaceOrder'));
      setStatusDescription(t('newAddress.pleaseTryAgain'));
      setStatusVisible(true);
    }
  };

  const renderPaymentIcon = (iconName: string) => {
    const iconProps = { width: 20, height: 20, color: theme.colors.gray[700] };
    
    switch (iconName) {
      case 'GooglePay':
        return (
          <Image 
            source={require('../assets/icons/GP.png')} 
            style={{ width: 20, height: 20 }} 
            resizeMode="contain" 
          />
        );
      case 'PhonePay':
        return (
          <Image 
            source={require('../assets/icons/PP.png')} 
            style={{ width: 20, height: 20 }} 
            resizeMode="contain" 
          />
        );
      case 'Paytm':
        return (
          <Image 
            source={require('../assets/icons/PTM.png')} 
            style={{ width: 20, height: 20 }} 
            resizeMode="contain" 
          />
        );
      case 'Wallet':
        return <WalletIcon {...iconProps} />;
      case 'Cards':
        return <CardsIcon {...iconProps} />;
      case 'Money':
        return <MoneyIcon {...iconProps} />;
      case 'Pay using UPI':
        return <MobileIcon {...iconProps} />;
      case 'F2C Wallet':
        return <WalletIcon {...iconProps} />;
      case 'Credit / Debit card':
        return <CardsIcon {...iconProps} />;
      case 'Cash on delivery':
        return <MoneyIcon {...iconProps} />;
      default:
        return <MobileIcon {...iconProps} />;
    }
  };

  const renderPaymentSection = (title: string, methods: any[], sectionKey: string) => {
    const isExpanded = expandedSection === sectionKey;
    
    return (
      <View key={sectionKey} style={styles.paymentSection}>
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => handleSectionToggle(sectionKey)}
        >  
          <View style={{display:'flex', flexDirection:'row', justifyContent:'flex-start', alignItems:'center', gap:16}}>
            {renderPaymentIcon(title)}
            <Typography variant="textSm" style={styles.sectionTitle}>
              {title}
            </Typography>
          </View>
          
          <Typography variant="textLg" style={[
            styles.expandIcon,
            isExpanded && styles.expandIconRotated
          ]}>
            <DownArrow/>
          </Typography>
        </TouchableOpacity>
        
        {isExpanded && (
          <View style={styles.methodsList}>
            {methods.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentMethodItem,
                  selectedPaymentMethod === method.id && styles.selectedPaymentMethod
                ]}
                onPress={() => handlePaymentMethodSelect(method.id)}
              >
                <View style={styles.methodInfo}>
                  <View style={styles.methodIcon}>
                    {renderPaymentIcon(method.icon)}
                  </View>
                  <Typography variant="textMd" style={styles.methodName}>
                    {method.name}
                  </Typography>
                </View>
                <View style={[
                  styles.radioButton,
                  selectedPaymentMethod === method.id && styles.selectedRadioButton
                ]}>
                  {selectedPaymentMethod === method.id && <View style={styles.radioButtonInner} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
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

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Delivery Address Section */}
        <View style={[styles.section, {
          borderBottomWidth: 1,
          borderColor: theme.colors.gray[200]
        }]}>
          <View style={{flex:1, flexDirection:'row',justifyContent:'space-between', alignItems:'center', marginBottom:12, paddingHorizontal:16}}>
            <Typography variant="textSm" style={styles.sectionTitle}>
              {t('payment.deliveryAddress')}
            </Typography>
            <TouchableOpacity onPress={handleChangeLocation}>
              <Typography variant="textSm" style={styles.changeLocationText}>
                {t('payment.changeLocation')}
              </Typography>
            </TouchableOpacity>
          </View>
          
          {/* <View style={styles.addressCard}> */}
            <View style={styles.addressInfo}>
              <View style={styles.locationIcon}>
                <LocationIcon width={20} height={20} color={theme.colors.gray[600]} />
              </View>
              <View style={styles.addressDetails}>
                <Typography variant="textMd" style={styles.addressNickname}>
                  {selectedAddress?.nickname || t('payment.selectedAddress')}
                </Typography>
                <Typography variant="textSm" style={styles.addressText}>
                  {selectedAddress?.fullAddress || t('payment.addressNotSelected')}
                </Typography>
              </View>
            {/* </View> */}
            
          </View>
        </View>

        {/* Payment Methods Section */}
        <View style={styles.section}>
          <Typography variant="textMd" style={[styles.sectionTitle, {paddingHorizontal:16, marginBottom:16}]}>
            {t('payment.paymentMethods')}
          </Typography>
          
          {Object.entries(paymentMethods).map(([key, methods]) => {
            const sectionTitles = {
              UPI: t('payment.payUsingUPI'),
              WALLET: t('payment.f2cWallet'),
              CARD: t('payment.creditDebitCard'),
              CASH: t('payment.cashOnDelivery')
            };
            return renderPaymentSection(sectionTitles[key as keyof typeof sectionTitles], methods, key);
          })}
        </View>

        {/* Order Summary Section */}
        <View style={styles.section}>
          <Typography variant="textMd" style={[styles.sectionTitle,{paddingHorizontal:16}]}>
            {t('bag.orderSummary')}
          </Typography>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Typography variant="textSm" style={styles.summaryLabel}>{t('bag.subTotal')}</Typography>
              <Typography variant="textSm" style={styles.summaryValue}>
                ₹{cartSummary?.subTotal?.toLocaleString() || '0'}
              </Typography>
            </View>
            <View style={styles.summaryRow}>
              <Typography variant="textSm" style={styles.summaryLabel}>{t('bag.vat')}</Typography>
              <Typography variant="textSm" style={styles.summaryValue}>
                ₹{cartSummary?.vatAmount?.toLocaleString() || '0.00'}
              </Typography>
            </View>
            <View style={styles.summaryRow}>
              <Typography variant="textSm" style={styles.summaryLabel}>{t('bag.shippingFee')}</Typography>
              <Typography variant="textSm" style={styles.summaryValue}>
                ₹{cartSummary?.shippingFee?.toLocaleString() || '80'}
              </Typography>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Typography variant="textMd" style={styles.totalLabel}>{t('bag.total')}</Typography>
              <Typography variant="textLg" style={styles.totalValue}>
                ₹{cartSummary?.total?.toLocaleString() || '0'}
              </Typography>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <Button
          variant="primary"
          title={t('payment.placeOrder')}
          onPress={handlePlaceOrder}
          disabled={isLoading || !selectedAddressId || !selectedPaymentMethod}
        />
      </View>

      <StatusModal 
        visible={statusVisible}
        variant={statusVariant}
        title={statusTitle}
        description={statusDescription}
        primaryText={t('common.ok')}
        onPrimary={() => setStatusVisible(false)}
        onClose={() => setStatusVisible(false)}
      />
    </SafeAreaViewProvider>
  );
};

export default PaymentScreen;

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
    marginRight:12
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
  section: {
    // padding: 16,
    paddingVertical:16,
    // borderBottomWidth: 1,
    // borderColor: theme.colors.gray[200]
  },
  sectionTitle: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  addressCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  addressInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    paddingHorizontal: 16,
  },
  locationIcon: {
    marginRight: 12,
  },
  addressDetails: {
    flex: 1,
  },
  addressNickname: {
    fontWeight: '600',
    color: theme.colors.gray[900],
    marginBottom: 4,
  },
  addressText: {
    color: theme.colors.gray[600],
    fontWeight:400
  },
  changeLocationText: {
    color: theme.colors.primary[600],
    textDecorationLine: 'underline',
  },
  paymentSection: {
    // backgroundColor: 'white',
    // borderRadius: 12,
    // borderWidth: 1,
    // borderColor: theme.colors.gray[200],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: theme.colors.gray[200]
  },
  expandIcon: {
    color: theme.colors.gray[400],
    fontSize: 12,
  },
  expandIconRotated: {
    transform: [{ rotate: '180deg' }],
  },
  methodsList: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  paymentMethodItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingHorizontal:20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  selectedPaymentMethod: {
    backgroundColor: theme.colors.primary[50],
  },
  methodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  methodIcon: {
    marginRight: 12,
  },
  methodName: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRadioButton: {
    borderColor: theme.colors.primary[600],
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary[600],
  },
  summaryCard: {
    // backgroundColor: 'white',
    // borderRadius: 12,
    padding: 16,
    // borderWidth: 1,
    // borderColor: theme.colors.gray[200],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  summaryLabel: {
    color: theme.colors.gray[500],
    fontWeight: '500',
  },
  summaryValue: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  totalLabel: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  totalValue: {
    fontWeight: '700',
    color: theme.colors.gray[900],
  },
  bottomContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
});
