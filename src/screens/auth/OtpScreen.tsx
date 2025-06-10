import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import Button from '../../components/ui/Button';
import theme from '../../theme';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import BackIcon from '../../assets/icons/BackIcon';
import { SafeAreaView } from 'react-native-safe-area-context';
import Logo from '../../assets/icons/logo';
import Typography from '../../components/ui/Typography';
import { useTranslation } from 'react-i18next';
import Logo1 from '../../assets/icons/Logo1';
import { useVerifyOtpMutation, useLazyGetOnboardingStatusQuery } from '../../redux/apis/auth.api';
import { storage } from '../../hooks/useMMKVStorage';

const OtpScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute();
  const { phone } = route.params as { phone: string };
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(20);
  const inputs = useRef<(TextInput | null)[]>([]);
  const { t } = useTranslation();
  const [verifyOtp, { isLoading }] = useVerifyOtpMutation();
  const [getOnboardingStatus] = useLazyGetOnboardingStatusQuery();
  

  React.useEffect(() => {
    if (timer === 0) return;
    const interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (text: string, idx: number) => {
    // Handle paste event
    if (text.length > 1) {
      const digits = text.split('').slice(0, 6);
      const newOtp = [...otp];
      digits.forEach((digit, index) => {
        if (index < 6) {
          newOtp[index] = digit;
        }
      });
      setOtp(newOtp);
      // Focus the next empty field or the last field
      const nextEmptyIndex = newOtp.findIndex(digit => !digit);
      if (nextEmptyIndex !== -1) {
        inputs.current[nextEmptyIndex]?.focus();
      } else {
        inputs.current[5]?.focus();
      }
      return;
    }

    if (/^\d?$/.test(text)) {
      const newOtp = [...otp];
      newOtp[idx] = text;
      setOtp(newOtp);
      
      // Move to next input if there's a value
      if (text && idx < 5) {
        inputs.current[idx + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (e: any, idx: number) => {
    // Handle backspace
    if (e.nativeEvent.key === 'Backspace') {
      const newOtp = [...otp];
      if (!newOtp[idx] && idx > 0) {
        // If current field is empty and not the first field, move to previous field
        inputs.current[idx - 1]?.focus();
        newOtp[idx - 1] = '';
        setOtp(newOtp);
      } else {
        // Clear current field
        newOtp[idx] = '';
        setOtp(newOtp);
      }
    }
  };

  const handleContinue = async () => {
    if (otp.join('').length === 6) {
      try {
        const response = await verifyOtp({
          phone,
          otp: otp.join('')
        }).unwrap();
        // if (response.r.data.access_token) {
        //   navigation.navigate('SuccessScreen', {
        //     title: 'Your OTP has been successfully verified!',
        //     subtitle: 'Verification complete! Next, tell us a little about you',
        //     buttonText: 'Proceed to set profile',
        //     token:response.r.data.access_token
        //   });
        // }
        if (response.s.s) {
          if(!(storage.getBoolean('isGuestUser'))){
            const { data: onboardingData } = await getOnboardingStatus();
            // if(!(onboardingData?.r.data.onboarding_completed)){
            //   navigation.navigate('SuccessScreen', {
            //     title: 'Your OTP has been successfully verified!',
            //     subtitle: 'Verification complete! Next, tell us a little about you',
            //     buttonText: 'Proceed to set profile',
            //   });
            // }
          }
        }
      } catch (error) {
        console.error('Error verifying OTP:', error);
        // You might want to show an error message to the user here
      }
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Logo1 height={100} width={60} />
          </View>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, marginBottom:10}}>
            <BackIcon />
          </TouchableOpacity>
          <Typography variant='displaySm' style={styles.title}>{t('otp.title')}</Typography>
          <Typography variant='textSm' style={styles.subtitle}>
            {t('otp.subtitle')} {phone} <Typography style={styles.edit} onPress={() => navigation.goBack()}>{t('otp.edit')}</Typography>
          </Typography>
          <View style={styles.otpRow}>
            {otp.map((digit, idx) => (
              <TextInput
                key={idx}
                ref={ref => { inputs.current[idx] = ref; }}
                style={styles.otpInput}
                keyboardType="number-pad"
                maxLength={6}
                value={digit}
                onChangeText={text => handleChange(text, idx)}
                onKeyPress={e => handleKeyPress(e, idx)}
                autoFocus={idx === 0}
                selectTextOnFocus
                textContentType="oneTimeCode"
              />
            ))}
          </View>
          <Typography variant='textSm' style={styles.retryText}>
            {t('otp.didntReceive')} <Typography variant='textSm' style={styles.retryLink} onPress={() => timer === 0 && setTimer(20)}>{t('otp.retry')}</Typography> {t('otp.timerPrefix')} 00:{timer.toString().padStart(2, '0')}
          </Typography>
          <Button
            title={t('otp.continue')}
            onPress={handleContinue}
            disabled={otp.join('').length !== 6}
            loading={isLoading}
          />
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 22,
    justifyContent: 'flex-start',
  },
  logo: {
    marginTop: 24,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'flex-start' },
  backText: { color: theme.colors.primary[900], fontSize: 16 },
  title: { fontWeight: 'bold',marginBottom: 4, },
  subtitle: {fontWeight:500, marginBottom:22},
  edit: { color: theme.colors.primary[600], textDecorationLine: 'underline' },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  otpInput: { width: 48, height: 56, borderWidth: 1, borderColor: theme.colors.gray[300], borderRadius: 8, textAlign: 'center', fontSize: 24, color: theme.colors.gray[900] },
  retryText: {fontWeight:500, color: theme.colors.gray[500], marginBottom: 24 },
  retryLink: { color: theme.colors.primary[600], textDecorationLine: 'underline' },
  btn: { backgroundColor: theme.colors.gray[200] },
  btnActive: { backgroundColor: theme.colors.primary[900] },
});

export default OtpScreen; 