import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  RefreshControl
} from 'react-native';
import { SafeAreaView as SafeAreaViewProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import Button from '../components/ui/Button';
import StatusModal from '../components/common/StatusModal';
import { useGetAddressesQuery } from '../redux/apis/auth.api';
import { hexToRgba } from '../utils/hextorgba';
import { PlaneIcon, PlusIcon } from 'lucide-nativewind';

interface AddressSelectionScreenProps {
  navigation: any;
  route: any;
}

const AddressSelectionScreen: React.FC<AddressSelectionScreenProps> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statusVisible, setStatusVisible] = useState(false);
  const [statusVariant, setStatusVariant] = useState<'success' | 'warning' | 'error'>('success');
  const [statusTitle, setStatusTitle] = useState('');
  const [statusDescription, setStatusDescription] = useState<string | undefined>(undefined);

  const { data: addressesData, isLoading, refetch } = useGetAddressesQuery();
  const addresses = addressesData?.r?.data || [];

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const handleSelectAddress = (addressId: number) => {
    setSelectedAddressId(addressId);
  };

  const handleContinue = () => {
    if (!selectedAddressId) {
      setStatusVariant('error');
      setStatusTitle(t('deliveryDetails.pleaseSelectAddress'));
      setStatusDescription(t('addressSelection.needToSelectAddress'));
      setStatusVisible(true);
      return;
    }

    // Check if this is from profile flow (DeliveryDetailsScreen)
    if (route.params?.fromProfile) {
      // Just go back to delivery details screen
      navigation.goBack();
    } else {
      // Navigate to payment screen with selected address (order flow)
      navigation.navigate('PaymentScreen', { 
        selectedAddressId,
        cartSummary: route.params?.cartSummary 
      });
    }
  };

  const handleAddNewAddress = () => {
    navigation.navigate('NewAddressScreen', { 
      onAddressAdded: () => {
        refetch(); // Refresh addresses list when returning
      }
    });
  };

  const renderAddressItem = (address: any) => {
    const isSelected = selectedAddressId === address.id;
    
    return (
      <TouchableOpacity
        key={address.id}
        style={[
          styles.addressCard,
          isSelected && styles.selectedAddressCard
        ]}
        onPress={() => handleSelectAddress(address.id)}
      >
        <View style={styles.addressHeader}>
          <View style={[
            styles.radioButton,
            isSelected && styles.selectedRadioButton
          ]}>
            {isSelected && <View style={styles.radioButtonInner} />}
          </View>

          <View style={{gap:4}}>
            <View style={styles.addressInfo}>
              <Typography variant="textMd" style={styles.addressNickname}>
                {address.nickname}
              </Typography>
              {address.isDefault && (
                <View style={styles.defaultTag}>
                  <Typography variant="textXs" style={styles.defaultTagText}>
                    {t('deliveryDetails.default')}
                  </Typography>
                </View>
              )}
            </View>
            <Typography variant="textSm" style={styles.fullAddress}>
              {address.fullAddress}
            </Typography>
         </View>
        </View>
        
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Typography variant="textLg" style={styles.emptyTitle}>
        {t('addressSelection.noAddressesFound')}
      </Typography>
      <Typography variant="textSm" style={styles.emptySubtitle}>
        {t('addressSelection.addFirstAddress')}
      </Typography>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaViewProvider style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <BackIcon />
          </TouchableOpacity>
          <Typography variant="textLg" style={styles.headerTitle}>
            {t('newAddress.address')}
          </Typography>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.loadingContainer}>
          <Typography variant="textLg">{t('deliveryDetails.loadingAddresses')}</Typography>
        </View>
      </SafeAreaViewProvider>
    );
  }

  return (
    <SafeAreaViewProvider style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('newAddress.address')}
        </Typography>
        <View style={styles.headerRight} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.content}>
          <Typography variant="textMd" style={styles.sectionTitle}>
            {t('deliveryDetails.savedAddress')}
          </Typography>
          
          {addresses.length === 0 ? (
            renderEmptyState()
          ) : (
            <View style={styles.addressesList}>
              {addresses.map(renderAddressItem)}
            </View>
          )}

          {/* <TouchableOpacity 
            style={styles.addNewAddressButton}
            onPress={handleAddNewAddress}
          >
            <Typography variant="textLg" style={styles.addNewAddressText}>
              +
            </Typography>
            <Typography variant="textMd" style={styles.addNewAddressLabel}>
              Add New Address
            </Typography>
          </TouchableOpacity> */}
          <Button variant='outline' title={t('deliveryDetails.addNewAddress')} onPress={handleAddNewAddress} startIcon={<PlusIcon/>}>

          </Button>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <Button
          variant="primary"
          title={route.params?.fromProfile ? t('addressSelection.done') : t('addressSelection.selectAddress')}
          onPress={handleContinue}
          disabled={!selectedAddressId}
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

export default AddressSelectionScreen;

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
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    color: theme.colors.gray[900],
    marginBottom: 16,
  },
  addressesList: {
    marginBottom: 24,
  },
  addressCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  selectedAddressCard: {
    borderColor: theme.colors.secondary[600],
    backgroundColor: hexToRgba(theme.colors.secondary[600], 0.05),
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  addressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  addressNickname: {
    fontWeight: '600',
    color: theme.colors.gray[900],
    marginRight: 8,
  },
  defaultTag: {
    backgroundColor: theme.colors.secondary[600],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultTagText: {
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
    marginRight:12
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
  fullAddress: {
    color: theme.colors.gray[600],
    lineHeight: 20,
    fontWeight:400
  },
  addNewAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderStyle: 'dashed',
  },
  addNewAddressText: {
    color: theme.colors.gray[600],
    marginRight: 8,
    fontWeight: '600',
  },
  addNewAddressLabel: {
    color: theme.colors.gray[600],
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    fontWeight: '600',
    color: theme.colors.gray[900],
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    color: theme.colors.gray[500],
    textAlign: 'center',
  },
  bottomContainer: {
    padding: 16,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
