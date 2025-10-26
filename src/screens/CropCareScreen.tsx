import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import theme from '../theme';

const CropCareScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  useEffect(() => {
    // Navigate directly to crop selection screen
    (navigation as any).navigate('CropCareCropSelection');
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Typography variant="textXl" style={styles.title}>
          {t('features.cropCare')}
        </Typography>
        <Typography variant="textMd" style={styles.subtitle}>
          Loading...
        </Typography>
      </View>
    </SafeAreaView>
  );
};

export default CropCareScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    color: theme.colors.gray[600],
  },
});
