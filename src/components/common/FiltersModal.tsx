import React, { useState } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Typography from '../ui/Typography';
import theme from '../../theme';

interface FiltersModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
}

const FiltersModal: React.FC<FiltersModalProps> = ({ visible, onClose, onApply }) => {
  const [selectedSort, setSelectedSort] = useState('Relevance');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quantityRange, setQuantityRange] = useState({ min: 50, max: 100 });
  const [priceRange, setPriceRange] = useState({ min: 300, max: 5000 });
  const [selectedBrand, setSelectedBrand] = useState('Ramban Combo Fertilizers');

  const sortOptions = ['Relevance', 'Price: Low - High', 'Price: High - Low'];
  const categoryOptions = ['All', 'Seeds', 'Pesticides', 'Fertilizers'];
  const brandOptions = ['Ramban Combo Fertilizers', 'Ugaoo', 'Plant Care'];

  const handleApply = () => {
    onApply({
      sort: selectedSort,
      category: selectedCategory,
      quantityRange,
      priceRange,
      brand: selectedBrand,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Typography variant="textLg" style={styles.headerTitle}>
            Filters
          </Typography>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Typography variant="textLg">✕</Typography>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Sort By Section */}
          <View style={styles.section}>
            <Typography variant="textMd" style={styles.sectionTitle}>
              Sort By
            </Typography>
            <View style={styles.optionsContainer}>
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    selectedSort === option && styles.selectedOptionButton
                  ]}
                  onPress={() => setSelectedSort(option)}
                >
                  <Typography 
                    variant="textSm" 
                    style={[
                      styles.optionText,
                      selectedSort === option && styles.selectedOptionText
                    ]}
                  >
                    {option}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Category Section */}
          <View style={styles.section}>
            <Typography variant="textMd" style={styles.sectionTitle}>
              Category
            </Typography>
            <View style={styles.optionsContainer}>
              {categoryOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    selectedCategory === option && styles.selectedOptionButton
                  ]}
                  onPress={() => setSelectedCategory(option)}
                >
                  <Typography 
                    variant="textSm" 
                    style={[
                      styles.optionText,
                      selectedCategory === option && styles.selectedOptionText
                    ]}
                  >
                    {option}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Quantity Section */}
          <View style={styles.section}>
            <Typography variant="textMd" style={styles.sectionTitle}>
              Quantity
            </Typography>
            <View style={styles.rangeContainer}>
              <Typography variant="textSm" style={styles.rangeText}>
                {quantityRange.min} Qty. - {quantityRange.max} Qty.
              </Typography>
              <View style={styles.rangeSlider}>
                <View style={styles.rangeTrack} />
                <View style={styles.rangeHandle} />
              </View>
            </View>
          </View>

          {/* Price Section */}
          <View style={styles.section}>
            <Typography variant="textMd" style={styles.sectionTitle}>
              Price
            </Typography>
            <View style={styles.rangeContainer}>
              <Typography variant="textSm" style={styles.rangeText}>
                ₹{priceRange.min} - ₹{priceRange.max}
              </Typography>
              <View style={styles.rangeSlider}>
                <View style={styles.rangeTrack} />
                <View style={styles.rangeHandle} />
              </View>
            </View>
          </View>

          {/* Brand Section */}
          <View style={styles.section}>
            <Typography variant="textMd" style={styles.sectionTitle}>
              Brand
            </Typography>
            <TouchableOpacity style={styles.brandSelector}>
              <Typography variant="textSm" style={styles.brandText}>
                {selectedBrand}
              </Typography>
              <Typography variant="textSm">▼</Typography>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Typography variant="textMd" style={styles.applyButtonText}>
              Apply Filters
            </Typography>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default FiltersModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  headerTitle: {
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.gray[50],
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  selectedOptionButton: {
    backgroundColor: theme.colors.primary[100],
    borderColor: theme.colors.primary[300],
  },
  optionText: {
    color: theme.colors.gray[600],
  },
  selectedOptionText: {
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  rangeContainer: {
    marginTop: 8,
  },
  rangeText: {
    color: theme.colors.gray[600],
    marginBottom: 12,
  },
  rangeSlider: {
    height: 4,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 2,
    position: 'relative',
  },
  rangeTrack: {
    height: '100%',
    backgroundColor: theme.colors.primary[300],
    borderRadius: 2,
    width: '60%',
  },
  rangeHandle: {
    position: 'absolute',
    top: -6,
    right: '40%',
    width: 16,
    height: 16,
    backgroundColor: theme.colors.primary[600],
    borderRadius: 8,
  },
  brandSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  brandText: {
    color: theme.colors.gray[700],
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  applyButton: {
    backgroundColor: theme.colors.primary[600],
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: theme.colors.gray[50],
    fontWeight: '600',
  },
});
