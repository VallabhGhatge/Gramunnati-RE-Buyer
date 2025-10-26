import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import theme from '../theme';

const CropProtectionScreen = () => {
  const { t } = useTranslation();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Typography variant="textXl" style={styles.title}>
          {t('features.cropProtection')}
        </Typography>
        <Typography variant="textMd" style={styles.subtitle}>
          {t('features.comingSoon')}
        </Typography>
      </View>
    </SafeAreaView>
  );
};

export default CropProtectionScreen;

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
