import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Keyboard, TouchableWithoutFeedback, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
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
import { useVerifyOtpMutation, useLazyGetOnboardingStatusQuery, useSendOtpMutation } from '../../redux/apis/auth.api';
import { storage } from '../../hooks/useMMKVStorage';
import AlertCircleIcon from '../../assets/icons/AlertCircleIcon';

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
  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();
  const [error, setError] = useState<string | null>(null);
  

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
        if (response.s.s) {
          if(!(storage.getBoolean('isGuestUser'))){
            const { data: onboardingData } = await getOnboardingStatus();
          }
        }
      } catch (err:any) {
        if (err && err.data && err.data.s && err.data.s.s === false) {
          setError(t('otp.invalidOtp'));
        } else {
          setError(t('otp.invalidOtp'));
        }
        console.error('Error verifying OTP:', err);
      }
    }
  };

  const handleRetry = async () => {
    if (timer === 0 && !isSendingOtp) {
      setOtp(['', '', '', '', '', '']);
      setError(null);
      if (inputs.current[0]) {
        inputs.current[0].focus();
      }
      try {
        await sendOtp(phone).unwrap();
        setTimer(20);
      } catch (err) {
        console.error('Error resending OTP:', err);
        setError(t('otp.resendFailed'));
      }
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Logo1 height={100} width={60} />
              </View>
              <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, marginBottom: 10 }}>
                <BackIcon />
              </TouchableOpacity>
              <Typography variant='displaySm' style={styles.title}>{t('otp.title')}</Typography>
              <Typography variant='textSm' style={styles.subtitle}>
                {t('otp.subtitle')} {phone} <Typography style={styles.edit} onPress={() => navigation.goBack()}>{t('otp.edit')}</Typography>
              </Typography>
              <View style={styles.otpRow}>
                {otp.map((digit, idx) => (
                  <TextInput
                    style={[styles.otpInput, !!error && styles.otpInputError]}
                    key={idx}
                    ref={ref => { inputs.current[idx] = ref; }}
                    keyboardType="number-pad"
                    maxLength={1}
                    value={digit}
                    onChangeText={text => handleChange(text, idx)}
                    onKeyPress={e => handleKeyPress(e, idx)}
                    autoFocus={idx === 0}
                    selectTextOnFocus
                    textContentType="oneTimeCode"
                  />
                ))}
              </View>

              {error && (
                <View style={styles.errorContainer}>
                  <AlertCircleIcon color={theme.colors.error[500]} size={18} />
                  <Typography variant="textSm" style={styles.errorText}>
                    {error}
                  </Typography>
                </View>
              )}
              <Typography variant='textSm' style={styles.retryText}>
                {t('otp.didntReceive')} <Typography onPress={handleRetry} variant='textSm' style={styles.retryLink} >{t('otp.retry')}</Typography> {t('otp.timerPrefix')} 00:{timer.toString().padStart(2, '0')}
              </Typography>
              <Button
                title={t('otp.continue')}
                onPress={handleContinue}
                disabled={otp.join('').length !== 6}
                loading={isLoading}
              />
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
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
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  errorText: {
    color: theme.colors.error[500],
    marginLeft: 8,
    fontWeight:400
  },
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'flex-start' },
  backText: { color: theme.colors.primary[900], fontSize: 16 },
  title: { fontWeight: 'bold',marginBottom: 4, },
  subtitle: {fontWeight:500, marginBottom:22},
  edit: { color: theme.colors.primary[600], textDecorationLine: 'underline', top:4 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  otpInput: { width: 48, height: 56, borderWidth: 1, borderColor: theme.colors.gray[300], borderRadius: 8, textAlign: 'center', fontSize: 24, color: theme.colors.gray[900] },
  retryText: {fontWeight:500, color: theme.colors.gray[500], marginBottom: 24 },
  retryLink: { color: theme.colors.primary[600], textDecorationLine: 'underline', top:5 },
  btn: { backgroundColor: theme.colors.gray[200] },
  btnActive: { backgroundColor: theme.colors.primary[900] },
  otpInputError: {
    borderColor: theme.colors.error[300],
  },
});

export default OtpScreen; 