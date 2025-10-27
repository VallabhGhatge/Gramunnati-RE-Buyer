import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import LanguageRadioButton from '../components/common/LanguageRadioButton';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import { NavigationService } from '../utils/NavigationService';

const LANGUAGES: { key: string; label: string; description: string }[] = [
  {
    key: 'mr',
    label: 'मराठी',
    description: 'शेतकऱ्यांचा विश्वास, आमचा प्राधान्य',
  },
  {
    key: 'hi',
    label: 'हिंदी',
    description: 'किसानों का विश्वास, हमारी जिम्मेदारी',
  },
  {
    key: 'en',
    label: 'English',
    description: "Farmers' trust, our priority",
  },
];

const LanguageSettingsScreen = () => {
  const { t } = useTranslation();
  const { currentLanguage, changeAppLanguage, isLoading } = useLanguage();
  const [localSelected, setLocalSelected] = useState<string>(currentLanguage);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleSaveLanguage = async () => {
    if (!localSelected) {
      Alert.alert(t('common.error') || 'Error', t('common.selectLanguage') || 'Please select a language');
      return;
    }

    if (localSelected !== currentLanguage) {
      await changeAppLanguage(localSelected);
    }

    Alert.alert(t('common.success') || 'Success', t('common.languageUpdated') || 'Language updated successfully', [
      {
        text: t('common.ok') || 'OK',
        onPress: () => NavigationService.goBack(),
      },
    ]);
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
            {t('languages.selectLanguage') || 'App Language'}
          </Typography>
        </View>
        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Typography variant="textMd" style={styles.subtitle}>
          {t('languages.selectLanguageDescription') || 'Select your language preference'}
        </Typography>

        <View style={styles.languageContainer}>
          {LANGUAGES.map(lang => (
            <LanguageRadioButton
              key={lang.key}
              label={lang.label}
              description={lang.description}
              checked={localSelected === lang.key}
              onPress={() => setLocalSelected(lang.key)}
            />
          ))}
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            title={t('common.save') || 'Save Language'}
            onPress={handleSaveLanguage}
            disabled={isLoading || localSelected === currentLanguage}
            style={[
              styles.saveButton,
              (isLoading || localSelected === currentLanguage) ? styles.saveBtnDisabled : null
            ].filter(Boolean) as any}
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
  subtitle: {
    color: theme.colors.gray[700],
    marginTop: 20,
    marginBottom: 24,
    fontWeight:500
  },
  languageContainer: {
    gap: 12,
  },
  buttonContainer: {
    marginTop: 32,
    marginBottom: 40,
  },
  saveButton: {
    backgroundColor: theme.colors.primary[600],
  },
  saveBtnDisabled: {
    backgroundColor: theme.colors.gray[300],
  },
});

export default LanguageSettingsScreen;
