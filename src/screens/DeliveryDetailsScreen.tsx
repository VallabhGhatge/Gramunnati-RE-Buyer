import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useGetAddressesQuery } from '../redux/apis/auth.api';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import { NavigationService } from '../utils/NavigationService';
import { useNavigation } from '@react-navigation/native';

interface Address {
  id: number;
  userId: number;
  nickname: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

const DeliveryDetailsScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { data: addressesData, isLoading } = useGetAddressesQuery();
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);

  useEffect(() => {
    if (addressesData?.r?.data) {
      const defaultAddress = addressesData.r.data.find(addr => addr.isDefault);
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      }
    }
  }, [addressesData]);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleAddressSelection = (addressId: number) => {
    setSelectedAddressId(addressId);
  };

  const handleAddNewAddress = () => {
    (navigation as any).navigate('NewAddressScreen', { fromProfile: true });
  };

  const handleSelectDefaultAddress = () => {
    if (selectedAddressId) {
      // Here you would call an API to set the default address
      Alert.alert(t('common.success'), t('deliveryDetails.defaultAddressUpdated'));
      NavigationService.goBack();
    } else {
      Alert.alert(t('common.error'), t('deliveryDetails.pleaseSelectAddress'));
    }
  };

  const addresses = addressesData?.r?.data || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('profile.deliveryDetails')}
        </Typography>
        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Typography variant="textMd" style={styles.sectionTitle}>
          {t('deliveryDetails.savedAddress')}
        </Typography>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Typography variant="textMd" style={styles.loadingText}>
              {t('deliveryDetails.loadingAddresses')}
            </Typography>
          </View>
        ) : (
         <View style={styles.addressesList}>
            {addresses.map((address: Address) => (
              // <TouchableOpacity
              //   key={address.id}
              //   style={[
              //     styles.addressCard,
              //     selectedAddressId === address.id && styles.addressCardSelected
              //   ]}
              //   onPress={() => handleAddressSelection(address.id)}
              //   activeOpacity={0.7}
              // >
              //   <View style={styles.addressHeader}>
              //     <Typography variant="textMd" style={styles.addressNickname}>
              //       {address.nickname}
              //     </Typography>
              //     {address.isDefault && (
              //       <View style={styles.defaultBadge}>
              //         <Typography variant="textXs" style={styles.defaultText}>
              //           Default
              //         </Typography>
              //       </View>
              //     )}
              //   </View>
              //   <Typography variant="textSm" style={styles.addressText}>
              //     {address.fullAddress}
              //   </Typography>
              // </TouchableOpacity>

              <TouchableOpacity
                key={address.id}
                style={[
                  styles.addressCard
                ]}
              >
                <View style={styles.addressHeader}>
                  <View style={[
                    styles.radioButton,
                  ]}>
                    {<View style={styles.radioButtonInner} />}
                  </View>

                  <View style={{ gap: 4 }}>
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
            ))}

            <TouchableOpacity
              style={styles.addAddressButton}
              onPress={handleAddNewAddress}
              activeOpacity={0.7}
            >
              <Typography variant="textMd" style={styles.addAddressText}>
                + {t('deliveryDetails.addNewAddress')}
              </Typography>
            </TouchableOpacity>
          </View>
        )}

        {/* Select Default Button */}
        {/* <View style={styles.buttonContainer}>
          <Button
            title="Select Default Address"
            onPress={handleSelectDefaultAddress}
            style={styles.selectButton}
          />
        </View> */}

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: theme.colors.gray[800],
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: theme.colors.gray[700],
    marginTop: 20,
    marginBottom: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: theme.colors.gray[500],
  },
  addressCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  addressCardSelected: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[600],
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  addressNickname: {
    color: theme.colors.gray[800],
    fontWeight: '600',
  },
  defaultBadge: {
    backgroundColor: theme.colors.primary[600],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultText: {
    color: '#fff',
    fontWeight: '500',
  },
  addressText: {
    color: theme.colors.gray[600],
    lineHeight: 20,
  },
  addAddressButton: {
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  addAddressText: {
    color: theme.colors.gray[600],
    fontWeight: '500',
  },
  buttonContainer: {
    marginBottom: 40,
  },
  selectButton: {
    backgroundColor: theme.colors.primary[600],
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary[600],
  },
  addressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap:8
  },
  defaultTag: {
    backgroundColor: theme.colors.secondary[600],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fullAddress: {
    color: theme.colors.gray[600],
    lineHeight: 20,
    fontWeight: 400
  },
  defaultTagText: {
    fontWeight: '500',
  },
  addressesList: {
    marginBottom: 24,
  },
});

export default DeliveryDetailsScreen;
