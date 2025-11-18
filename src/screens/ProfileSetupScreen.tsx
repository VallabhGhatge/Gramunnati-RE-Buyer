import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Keyboard, TouchableWithoutFeedback, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Logo from '../assets/icons/logo';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import theme from '../theme';
import { AuthStackParamList } from '../types/auth-stack-param.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import Logo1 from '../assets/icons/Logo1';
import { useCheckPincodeServiceabilityQuery, useGetPincodeDetailsQuery, useUpdateProfileMutation } from '../redux/apis/auth.api';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/slices/auth.slice';
import { stateOptions, stateCityData } from '../utils/locationData';
import { getCurrentLanguage } from '../i18n';

const ProfileSetupScreen = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [cityOptions, setCityOptions] = useState<{ label: string; value: string }[]>([])
  const [pincode, setPincode] = useState('');
  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    pincode: '',
    state: '',
    city: '',
  })
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const dispatch = useDispatch();
  const [currentPincode, setCurrentPincode] = useState<string | null>(null)
  const { data: serviceabilityData, isLoading: isCheckingServiceability } = useCheckPincodeServiceabilityQuery(
    currentPincode || '',
    { skip: !currentPincode }
  )

  const { data: pincodeDetailsData, isLoading: isGettingPincodeDetails } = useGetPincodeDetailsQuery(
    currentPincode || '',
    { skip: !currentPincode || !serviceabilityData?.r.data }
  )


  const isFormValid =
    firstName.trim() !== '' &&
    lastName.trim() !== '' &&
    email.trim() !== '' &&
    address.trim() !== '' &&
    state.trim() !== '' &&
    city.trim() !== '' &&
    pincode.trim() !== '' &&
    Object.values(errors).every(error => !error)

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || email.trim() === '') {

      return t('errors.fieldRequired');
    }
    if (!emailRegex.test(email)) {
      return t('errors.invalidEmail');
    }
    return '';
  };

  const validatePincode = (pincode: string) => {
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    if (!pincode || pincode.trim() === '') {
      return t('errors.fieldRequired');
    }
    if (!pincodeRegex.test(pincode)) {
      return t('errors.invalidPincode');
    }
    return '';
  };

  const validateField = (field: string, value: string) => {
    if (!value || value.trim() === '') {
      return t('errors.fieldRequired')
    }

    // Special validation for email and pincode
    if (field === 'email') {
      return validateEmail(value);
    }
    if (field === 'pincode') {
      return validatePincode(value);
    }

    return ''
  }

  const handleFieldChange = (field: string, value: string, setter: (value: string) => void) => {
    setter(value);
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleFieldBlur = (field: string, value: string) => {
    setErrors(prev => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleSubmit = async () => {
    const newErrors = {
      firstName: validateField('firstName', firstName),
      lastName: validateField('lastName', lastName),
      email: validateField('email', email),
      address: validateField('address', address),
      state: validateField('state', state),
      city: validateField('city', city),
      pincode: validateField('pincode', pincode),
    }
    setErrors(newErrors)
    if (Object.values(newErrors).some(error => error)) {
      return
    }
    try {
      const response = await updateProfile({
        first_name: firstName,
        last_name: lastName,
        email: email,
        address_line_1: address,
        state: state,
        city: city,
        postal_code: pincode,
        selected_language: getCurrentLanguage()
      }).unwrap();

      if (response.s.s) {

        dispatch(setUser(response.r.data.user));
        navigation.navigate('CropTypeScreen');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  useEffect(() => {
    if (state) {
      setCityOptions(stateCityData[state] || [])
      setCity('')
    } else {
      setCityOptions([])
      setCity('')
    }
  }, [state])

  const handlePincodeChange = (value: string) => {
    setPincode(value)
    if (errors['pincode' as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, ['pincode']: '' }));
    }
    if (value.length < 6) {
      setState('')
      setCity('')
    }
    if (value.length === 6 && /^\d{6}$/.test(value)) {
      setCurrentPincode(value)
    }
  }

  // useEffect(() => {
  //   if (state) {
  //     setCityOptions(stateDistrictData[state] || [])
  //     setDistrict('')
  //   } else {
  //     setDistrictOptions([])
  //     setDistrict('')
  //   }
  // }, [state])

  useEffect(() => {
    if (serviceabilityData && currentPincode) {
      if (serviceabilityData.r.data) {
        setErrors(prev => ({ ...prev, ['pincode']: validateField('pincode', pincode) }));
      } else {
        setErrors(prev => ({ ...prev, ['pincode']: t('This pincode is not serviceable') }));
        setState('')
        setCity('')
        setCurrentPincode(null)
      }
    }
  }, [serviceabilityData, currentPincode, t])

  useEffect(() => {
    if (pincodeDetailsData?.r.data) {
      const { state: stateName, district: districtName } = pincodeDetailsData.r.data
      const stateOption = stateOptions.find(option =>
        option.label.toLowerCase() === stateName.toLowerCase()
      )

      if (stateOption) {
        setState(stateOption.value)
        setDistrictNameFromAPI(districtName)
      }

      setCurrentPincode(null)
    }
  }, [pincodeDetailsData])

  const [districtNameFromAPI, setDistrictNameFromAPI] = useState<string | null>(null)

  useEffect(() => {
    if (districtNameFromAPI && state && cityOptions.length > 0) {
      const districtOption = cityOptions.find(option =>
        option.label.toLowerCase() === districtNameFromAPI.toLowerCase()
      )

      if (districtOption) {
        setCity(districtOption.value)
      }

      setDistrictNameFromAPI(null)
    }
  }, [districtNameFromAPI, state, cityOptions])

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Logo1 height={100} width={60} />
          {/* <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, marginBottom: 10 }}>
            <BackIcon />
          </TouchableOpacity> */}
          <Typography variant="displaySm" style={styles.title}>
            {t('profile.setupYour')}{"\n"}
            <Typography variant="displaySm" fontFamily="geist" style={styles.bold}>
              {t('profile.farmingProfile')}
            </Typography>
          </Typography>
          <Typography variant="textSm" style={styles.subtitle}>
            {t('profile.journeyStarts')}
          </Typography>

          <Typography variant="textSm" style={styles.label}>{t('profile.firstName')}</Typography>
          <Input
            onBlur={() => handleFieldBlur('firstName', firstName)}
            error={errors.firstName}
            value={firstName}
            onChangeText={(value) => handleFieldChange('firstName', value, setFirstName)}
            placeholder={t('profile.enterFirstName')}
            style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.lastName')}</Typography>
          <Input
            onBlur={() => handleFieldBlur('lastName', lastName)}
            error={errors.lastName}
            value={lastName}
            onChangeText={(value) => handleFieldChange('lastName', value, setLastName)}
            placeholder={t('profile.enterLastName')}
            style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.email')}</Typography>
          <Input
            onBlur={() => handleFieldBlur('email', email)}
            error={errors.email}
            value={email}
            onChangeText={(value) => handleFieldChange('email', value, setEmail)}
            placeholder={t('profile.enterEmail')}
            style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.address')}</Typography>
          <Input
            onBlur={() => handleFieldBlur('address', address)}
            error={errors.address}
            value={address}
            onChangeText={(value) => handleFieldChange('address', value, setAddress)}
            placeholder={t('profile.enterAddress')}
            style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.pincode')}</Typography>
          <Input
            onBlur={() => handleFieldBlur('pincode', pincode)}
            error={errors.pincode}
            value={pincode}
            onChangeText={(value) => handlePincodeChange(value)}
            placeholder={t('profile.enterPincode')}
            style={styles.input}
            keyboardType="numeric"
          />

          <Typography variant="textSm" style={styles.label}>{t('profile.state')}</Typography>
          <Input
            onBlur={() => handleFieldBlur('state', state)}
            error={errors.state}
            value={state}
            type="select"
            options={stateOptions}
            onSelect={(value) => handleFieldChange('state', value, setState)}
            placeholder={t('profile.selectState')}
            style={styles.input}
            disabled
          />

          <Typography variant="textSm" style={styles.label}>{t('profile.city')}</Typography>
          <Input
            onBlur={() => handleFieldBlur('city', city)}
            error={errors.city}
            value={city}
            type="select"
            options={cityOptions}
            onSelect={(value) => handleFieldChange('city', value, setCity)}
            placeholder={t('profile.selectCity')}
            style={styles.input}
            disabled
          />

          <Button
            title={t('common.continue')}
            style={styles.button}
            disabled={!isFormValid || isLoading}
            onPress={handleSubmit}
            loading={isLoading}
          />
        </ScrollView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  content: {
    flexGrow: 1,
    padding: 22,
    justifyContent: 'flex-start',
  },
  logo: {
    marginTop: 24,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold',
  },
  bold: {
    fontWeight: 'bold',
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 8,
    fontWeight: '500',
  },
  label: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 18,
  },
  input: {
    width: '100%',
  },
  button: {
    width: '100%',
    marginTop: 24,
  },
});

export default ProfileSetupScreen; 