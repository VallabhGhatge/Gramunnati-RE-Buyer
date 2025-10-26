import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert
} from 'react-native';
import { SafeAreaView as SafeAreaViewProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import Button from '../components/ui/Button';
import StatusModal from '../components/common/StatusModal';
import { useAddAddressMutation } from '../redux/apis/auth.api';
import Input from '../components/ui/Input';
import CheckIcon from '../assets/icons/CheckIcon';

interface NewAddressScreenProps {
  navigation: any;
  route: any;
}

const NewAddressScreen: React.FC<NewAddressScreenProps> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const [nickname, setNickname] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [statusVisible, setStatusVisible] = useState(false);
  const [statusVariant, setStatusVariant] = useState<'success' | 'warning' | 'error'>('success');
  const [statusTitle, setStatusTitle] = useState('');
  const [statusDescription, setStatusDescription] = useState<string | undefined>(undefined);

  const [addAddress, { isLoading }] = useAddAddressMutation();

  const addressNicknames = [
    t('newAddress.home'),
    t('newAddress.work'),
    t('newAddress.office'),
    t('newAddress.other')
  ];

  const handleAddAddress = async () => {
    if (!nickname.trim()) {
      setStatusVariant('error');
      setStatusTitle(t('newAddress.nicknameRequired'));
      setStatusDescription(t('newAddress.pleaseEnterNickname'));
      setStatusVisible(true);
      return;
    }

    if (!fullAddress.trim()) {
      setStatusVariant('error');
      setStatusTitle(t('newAddress.addressRequired'));
      setStatusDescription(t('newAddress.pleaseEnterFullAddress'));
      setStatusVisible(true);
      return;
    }

    try {
      const result = await addAddress({
        nickname: nickname.trim(),
        fullAddress: fullAddress.trim(),
        isDefault
      }).unwrap();

      if (result.s.s) {
        setStatusVariant('success');
        setStatusTitle(t('newAddress.addressAddedSuccessfully'));
        setStatusDescription(t('newAddress.addressSaved'));
        setStatusVisible(true);

        // Call the callback if provided
        if (route.params?.onAddressAdded) {
          route.params.onAddressAdded();
        }

        // Navigate back after a short delay
        setTimeout(() => {
          navigation.goBack();
        }, 1500);
      }
    } catch (error) {
      console.error('Failed to add address:', error);
      setStatusVariant('error');
      setStatusTitle(t('newAddress.failedToAddAddress'));
      setStatusDescription(t('newAddress.pleaseTryAgain'));
      setStatusVisible(true);
    }
  };

  const handleClose = () => {
    Alert.alert(
      t('newAddress.discardChanges'),
      t('newAddress.areYouSureDiscard'),
      [
        { text: t('newAddress.cancel'), style: 'cancel' },
        { text: t('newAddress.discard'), style: 'destructive', onPress: () => navigation.goBack() }
      ]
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
          {t('newAddress.newAddress')}
        </Typography>
        {/* <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <Typography variant="textLg" style={styles.closeButtonText}>×</Typography>
        </TouchableOpacity> */}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Map Placeholder */}
          <View style={styles.mapContainer}>
            <View style={styles.mapPlaceholder}>
              <Typography variant="textSm" style={styles.mapPlaceholderText}>
                {t('newAddress.mapView')}
              </Typography>
              <View style={styles.mapPin}>
                <Typography variant="textLg" style={styles.mapPinText}>📍</Typography>
              </View>
            </View>
          </View>

          {/* Address Form */}
          <View style={styles.formContainer}>
            <View style={styles.formHeader}>
              <Typography variant="textLg" style={styles.formTitle}>
                {t('newAddress.address')}
              </Typography>
              <TouchableOpacity onPress={handleClose}>
                <Typography variant="textLg" style={styles.formCloseText}>×</Typography>
              </TouchableOpacity>
            </View>

            {/* Address Nickname */}
            <View style={styles.inputGroup}>
              <Typography variant="textSm" style={styles.inputLabel}>
                {t('newAddress.addressNickname')}
              </Typography>
              <Input
                value={nickname}
                type="select"
                options={addressNicknames.map((nick) => ({ label: nick, value: nick }))}
                onSelect={val => { setNickname(val); }}
                placeholder={t('newAddress.selectNickname')}
                style={styles.input}
              // onBlur={() => handleBlur('state', state)}
              // error={errors.state}
              // disabled={isLoadingPincode}
              />
              {/* <TouchableOpacity style={styles.dropdownInput}>
                <TextInput
                  style={styles.dropdownText}
                  placeholder="Select a address nickname"
                  value={nickname}
                  onChangeText={setNickname}
                  placeholderTextColor={theme.colors.gray[400]}
                />
              </TouchableOpacity> */}

              {/* Quick selection buttons */}
              {/* <View style={styles.quickSelectContainer}>
                {addressNicknames.map((nick) => (
                  <TouchableOpacity
                    key={nick}
                    style={[
                      styles.quickSelectButton,
                      nickname === nick && styles.quickSelectButtonActive
                    ]}
                    onPress={() => setNickname(nick)}
                  >
                    <Typography 
                      variant="textXs" 
                      style={[
                        styles.quickSelectText,
                        nickname === nick && styles.quickSelectTextActive
                      ]}
                    >
                      {nick}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </View> */}
            </View>

            {/* Full Address */}
            <View style={styles.inputGroup}>
              <Typography variant="textSm" style={styles.inputLabel}>
                {t('newAddress.fullAddress')}
              </Typography>
                <Input
                    value={fullAddress}
                    onChangeText={setFullAddress}
                    placeholder={t('newAddress.enterFullAddress')}
                    style={styles.input}
                    type='text'
                    // error={errors.pinCode || pincodeError}
                    // disabled={isLoadingPincode}
                />
            </View>

            {/* Default Address Checkbox */}
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setIsDefault(!isDefault)}
            > 
              <View
                style={[
                  styles.checkbox,
                  isDefault && styles.checkboxChecked
                ]}
              >
               {isDefault && (
                  <CheckIcon color={theme.colors.primary[600]} size={12} />
                )}
              </View>
              {/* <View style={[
                styles.checkbox,
                isDefault && styles.checkboxChecked
              ]}>
                {isDefault && (
                  <Typography variant="textSm" style={styles.checkmark}>✓</Typography>
                )}
              </View> */}
              <Typography variant="textSm" style={styles.checkboxLabel}>
                {t('newAddress.makeThisDefault')}
              </Typography>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <Button
          variant="primary"
          title={t('newAddress.addAddress')}
          onPress={handleAddAddress}
          disabled={isLoading || !nickname.trim() || !fullAddress.trim()}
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

export default NewAddressScreen;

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
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: theme.colors.gray[600],
    fontWeight: '300',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  mapContainer: {
    height:400,
    backgroundColor: theme.colors.gray[100],
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: theme.colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  mapPlaceholderText: {
    color: theme.colors.gray[500],
  },
  mapPin: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  mapPinText: {
    fontSize: 40,
  },
  formContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    marginTop: -20,
    flex: 1,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  formTitle: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  formCloseText: {
    fontSize: 24,
    color: theme.colors.gray[600],
    fontWeight: '300',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontWeight: '500',
    color: theme.colors.gray[700],
    marginBottom: 8,
  },
  dropdownInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: 'white',
  },
  dropdownText: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.gray[900],
  },
  dropdownArrow: {
    color: theme.colors.gray[400],
    fontSize: 12,
  },
  quickSelectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 8,
  },
  quickSelectButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    backgroundColor: 'white',
  },
  quickSelectButtonActive: {
    borderColor: theme.colors.primary[600],
    backgroundColor: theme.colors.primary[50],
  },
  quickSelectText: {
    color: theme.colors.gray[600],
    fontSize: 12,
  },
  quickSelectTextActive: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.gray[900],
    backgroundColor: 'white',
    minHeight: 80,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    backgroundColor: theme.colors.gray[50],
  },
  checkboxChecked: {
    borderColor: theme.colors.primary[600],
    backgroundColor: theme.colors.primary[50],
  },
  checkmark: {
    color: 'white',
    fontWeight: 'bold',
  },
  checkboxLabel: {
    color: theme.colors.gray[700],
    fontWeight: 400
  },
  bottomContainer: {
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  input: {
    width: '100%',
  },
});
