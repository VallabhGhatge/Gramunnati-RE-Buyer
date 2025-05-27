import React, { useState } from 'react';
import { TextInput, StyleSheet, ViewStyle, TextStyle, TouchableOpacity, View, Text, Platform, Modal, FlatList } from 'react-native';
import theme from '../../theme';
import DownArrow from '../../assets/icons/DownArrow';
import Typography from './Typography';

type InputProps = {
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle | TextStyle;
  secureTextEntry?: boolean;
  type?: 'text' | 'select';
  options?: { label: string; value: string }[];
  onSelect?: (value: string) => void;
  disabled?: boolean;
};

const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  style,
  secureTextEntry,
  type = 'text',
  options = [],
  onSelect,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  if (type === 'select') {
    const selectedLabel = options.find(opt => opt.value === value)?.label || placeholder || '';
    return (
      <View style={[styles.selectContainer, style]}>
        <TouchableOpacity
          style={[styles.input, { justifyContent: 'space-between' }]}
          onPress={() => !disabled && setIsOpen(true)}
          activeOpacity={0.7}
          disabled={disabled}
        >
          <Typography variant='textMd' style={[styles.selectLabel,{ color: value ? theme.colors.gray[900] : theme.colors.gray[500],  }]}>
            {selectedLabel}
          </Typography>
          <DownArrow />
        </TouchableOpacity>

        <Modal
          visible={isOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIsOpen(false)}
        >
          <TouchableOpacity 
            style={styles.modalOverlay} 
            onPress={() => setIsOpen(false)}
            activeOpacity={1}
          >
            <View style={styles.modalContent}>
              <FlatList
                data={options}
                keyExtractor={item => item.value}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.optionItem,
                      item.value === value && styles.selectedOption
                    ]}
                    onPress={() => {
                      setIsOpen(false);
                      onSelect && onSelect(item.value);
                    }}
                  >
                    <Typography variant='textMd' style={[
                      styles.optionText,
                      item.value === value && styles.selectedOptionText
                    ]
                    }>
                      {item.label}
                    </Typography>
                  </TouchableOpacity>
                )}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    );
  }

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      style={[
        styles.input,
        {
          backgroundColor: theme.colors.gray[50],
          color: value ? theme.colors.gray[900] : theme.colors.gray[500]
        },
        style
      ]}
      placeholderTextColor={theme.colors.gray[500]}
      secureTextEntry={secureTextEntry}
      editable={!disabled}
    />
  );
};

const styles = StyleSheet.create({
  selectContainer: {
    width: '100%',
  },
  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderRadius: 8,
    fontFamily: theme.typography.fontFamily.plusJakarta,
    fontSize: theme.typography.variants.textMd.fontSize,
    color: theme.colors.gray[900],
    backgroundColor: theme.colors.gray[50],
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    padding: 8,
    width: '80%',
    maxHeight: 300,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  optionItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  selectedOption: {
    backgroundColor: theme.colors.primary[50],
  },
  optionText: {
    fontSize: theme.typography.variants.textSm.fontSize,
    color: theme.colors.gray[900],
    fontWeight:500
  },
  selectedOptionText: {
    color: theme.colors.primary[600],
    fontWeight:700
  },
  selectLabel:{
    fontWeight:400
  }
});

export default Input; 