import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useGetMe } from '../hooks/useGetMe';
import { useUpdateProfileMutation } from '../redux/apis/auth.api';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import { NavigationService } from '../utils/NavigationService';

const BasicDetailsScreen = () => {
  const { t } = useTranslation();
  const { userData, refetch } = useGetMe();
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    address_line_1: '',
    state: '',
    city: '',
    postal_code: '',
    selected_language: ""
  });

  useEffect(() => {
    if (userData?.basicDetails) {
      setFormData({
        first_name: userData.basicDetails.firstName || '',
        last_name: userData.basicDetails.lastName || '',
        email: userData.basicDetails.email || '',
        address_line_1: userData.basicDetails.address?.addressLine1 || '',
        state: userData.basicDetails.address?.state || '',
        city: userData.basicDetails.address?.city || '',
        postal_code: userData.basicDetails.address?.postalCode || '',
        selected_language: userData.language?.selectedLanguage || ''
      });
    }
  }, [userData]);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveProfile = async () => {
    try {
      const result = await updateProfile(formData).unwrap();
      if (result.s.s) {
        Alert.alert(t('common.success'), t('basicDetails.profileUpdatedSuccessfully'));
        await refetch();
        NavigationService.goBack();
      } else {
        Alert.alert(t('common.error'), result.s.m || t('basicDetails.failedToUpdateProfile'));
      }
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert(t('common.error'), t('basicDetails.failedToUpdateProfile'));
    }
  };

  const handleProfilePictureUpload = () => {
    Alert.alert(t('basicDetails.comingSoon'), t('basicDetails.profilePictureUploadSoon'));
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <BackIcon color={theme.colors.gray[800]} size={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('profile.basicDetails')}
          </Typography>
        </View>

        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Photo Section */}
        <View style={styles.profilePhotoSection}>
          <Typography variant="textSm" style={styles.sectionLabel}>
            {t('basicDetails.profilePhoto')}
          </Typography>
          <View style={styles.profilePhotoContainer}>
            {/* <Image 
              source={{ uri: 'https://via.placeholder.com/80x80/4B8F29/FFFFFF?text=VP' }} 
              style={styles.profileImage}
            /> */}
            <TouchableOpacity
              style={styles.uploadArea}
              onPress={handleProfilePictureUpload}
              activeOpacity={0.7}
            >
              <View style={styles.uploadContent}>
                <Typography variant="textSm" style={styles.uploadText}>
                  {t('basicDetails.clickToUpload')}
                </Typography>
                <Typography variant="textXs" style={styles.uploadSubtext}>
                  {t('basicDetails.imageFormat')}
                </Typography>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Form Fields */}
        <View style={styles.formSection}>
          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('profile.firstName')}
            </Typography>
            <Input
              value={formData.first_name}
              onChangeText={(value) => handleInputChange('first_name', value)}
              placeholder={t('profile.enterFirstName')}
            />
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('profile.lastName')}
            </Typography>
            <Input
              value={formData.last_name}
              onChangeText={(value) => handleInputChange('last_name', value)}
              placeholder={t('profile.enterLastName')}
            />
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('profile.email')}
            </Typography>
            <Input
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder={t('profile.enterEmail')}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.phoneSection}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('auth.phoneNumber')}
            </Typography>
            <View style={styles.phoneContainer}>
              <View style={styles.countryCodeContainer}>
                <Typography variant="textMd" style={styles.countryCode}>
                  IN
                </Typography>
              </View>
              <View style={styles.phoneInputContainer}>
                <Typography variant="textMd" style={styles.phoneNumber}>
                  {userData?.basicDetails?.phone || '+91 83185 11234'}
                </Typography>
              </View>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('profile.address')}
            </Typography>
            <Input
              value={formData.address_line_1}
              onChangeText={(value) => handleInputChange('address_line_1', value)}
              placeholder={t('profile.enterAddress')}
            />
          </View>

          <View style={styles.dropdownContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('profile.state')}
            </Typography>
            <TouchableOpacity style={styles.dropdown}>
              <Typography variant="textMd" style={styles.dropdownText}>
                {formData.state || t('profile.selectState')}
              </Typography>
            </TouchableOpacity>
          </View>

          <View style={styles.dropdownContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('profile.city')}
            </Typography>
            <TouchableOpacity style={styles.dropdown}>
              <Typography variant="textMd" style={styles.dropdownText}>
                {formData.city || t('profile.selectCity')}
              </Typography>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('profile.pincode')}
            </Typography>
            <Input
              value={formData.postal_code}
              onChangeText={(value) => handleInputChange('postal_code', value)}
              placeholder={t('profile.enterPincode')}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            title={t('basicDetails.saveProfile')}
            onPress={handleSaveProfile}
            loading={isLoading}
            style={styles.saveButton}
          />
        </View>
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
  profilePhotoSection: {
    marginTop: 20,
  },
  sectionLabel: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 12,
  },
  profilePhotoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  uploadArea: {
    flex: 1,
    borderWidth: 2,
    borderColor: theme.colors.gray[300],
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadText: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  uploadSubtext: {
    color: theme.colors.gray[500],
    marginTop: 4,
  },
  formSection: {
    marginTop: 24,
  },
  inputContainer: {
    marginBottom: 16,
  },
  phoneSection: {
    marginBottom: 16,
  },
  inputLabel: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 8,
  },
  phoneContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  countryCodeContainer: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: theme.colors.gray[300],
    backgroundColor: theme.colors.gray[50],
  },
  countryCode: {
    color: theme.colors.gray[700],
    fontWeight: 500
  },
  phoneInputContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  phoneNumber: {
    color: theme.colors.gray[700],
    fontWeight: 500
  },
  dropdownContainer: {
    marginBottom: 16,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  dropdownText: {
    color: theme.colors.gray[700],
    fontWeight: 500
  },
  buttonContainer: {
    marginTop: 32,
    marginBottom: 40,
  },
  saveButton: {
    backgroundColor: theme.colors.primary[600],
  },
});

export default BasicDetailsScreen;
