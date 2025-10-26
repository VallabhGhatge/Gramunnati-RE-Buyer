import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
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
        Alert.alert('Success', 'Profile updated successfully');
        await refetch();
        NavigationService.goBack();
      } else {
        Alert.alert('Error', result.s.m || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleProfilePictureUpload = () => {
    Alert.alert('Coming Soon', 'Profile picture upload will be available soon');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          Basic Details
        </Typography>
        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Photo Section */}
        <View style={styles.profilePhotoSection}>
          <Typography variant="textSm" style={styles.sectionLabel}>
            Profile photo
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
                  Click to upload
                </Typography>
                <Typography variant="textXs" style={styles.uploadSubtext}>
                  PNG, JPG (max. 800x400px)
                </Typography>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Form Fields */}
        <View style={styles.formSection}>
          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              First name
            </Typography>
            <Input
              value={formData.first_name}
              onChangeText={(value) => handleInputChange('first_name', value)}
              placeholder="Enter first name"
            />
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              Last name
            </Typography>
            <Input
              value={formData.last_name}
              onChangeText={(value) => handleInputChange('last_name', value)}
              placeholder="Enter last name"
            />
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              Email
            </Typography>
            <Input
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder="Enter email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.phoneSection}>
            <Typography variant="textSm" style={styles.inputLabel}>
              Phone number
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
              Address line 1
            </Typography>
            <Input
              value={formData.address_line_1}
              onChangeText={(value) => handleInputChange('address_line_1', value)}
              placeholder="Enter address line 1"
            />
          </View>

          <View style={styles.dropdownContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              State
            </Typography>
            <TouchableOpacity style={styles.dropdown}>
              <Typography variant="textMd" style={styles.dropdownText}>
                {formData.state || 'Select state'}
              </Typography>
            </TouchableOpacity>
          </View>

          <View style={styles.dropdownContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              City
            </Typography>
            <TouchableOpacity style={styles.dropdown}>
              <Typography variant="textMd" style={styles.dropdownText}>
                {formData.city || 'Select city'}
              </Typography>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              Pin code
            </Typography>
            <Input
              value={formData.postal_code}
              onChangeText={(value) => handleInputChange('postal_code', value)}
              placeholder="Enter pin code"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="Save Profile"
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
  },
  phoneInputContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  phoneNumber: {
    color: theme.colors.gray[700],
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
