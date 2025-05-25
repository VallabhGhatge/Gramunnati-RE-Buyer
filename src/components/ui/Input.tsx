import React from 'react';
import { TextInput, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import theme from '../../theme';

type InputProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle | TextStyle;
  secureTextEntry?: boolean;
};

const Input: React.FC<InputProps> = ({ value, onChangeText, placeholder, style, secureTextEntry }) => {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      style={[styles.input, style]}
      placeholderTextColor={theme.colors.gray[400]}
      secureTextEntry={secureTextEntry}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.primary[300],
    borderRadius: 8,
    fontFamily: theme.typography.fontFamily.plusJakarta,
    fontSize: theme.typography.variants.textMd.fontSize,
    color: theme.colors.gray[900],
    backgroundColor: theme.colors.gray[50],
    marginBottom: 12,
  },
});

export default Input; 