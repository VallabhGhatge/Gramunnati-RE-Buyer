import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { storage } from '../hooks/useMMKVStorage';
import LanguageRadioButton from '../components/common/LanguageRadioButton';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import { NavigationService } from '../utils/NavigationService';
import { changeLanguage } from '../i18n';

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

const LANGUAGE_KEY = 'APP_LANGUAGE';

const LanguageSettingsScreen = () => {
  const selected = storage.getString(LANGUAGE_KEY);
  const [localSelected, setLocalSelected] = useState<string | null>(selected ?? null);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleSaveLanguage = () => {
    if (!localSelected) {
      Alert.alert('Error', 'Please select a language');
      return;
    }
    
    changeLanguage(localSelected);
    Alert.alert('Success', 'Language updated successfully', [
      {
        text: 'OK',
        onPress: () => NavigationService.goBack(),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          Change App Language
        </Typography>
        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Typography variant="textMd" style={styles.subtitle}>
          Select your language preference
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
            title="Save Language"
            onPress={handleSaveLanguage}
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
  subtitle: {
    color: theme.colors.gray[700],
    marginTop: 20,
    marginBottom: 24,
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
});

export default LanguageSettingsScreen;
