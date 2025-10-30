import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Typography from '../ui/Typography';
import theme from '../../theme';
import RangeSlider from '../ui/RangeSlider';

interface FiltersModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
  initialFilters?: any;
}

const FiltersModal: React.FC<FiltersModalProps> = ({ visible, onClose, onApply, initialFilters }) => {
  const [selectedSort, setSelectedSort] = useState(initialFilters?.sort || 'Relevance');
  const [selectedCategory, setSelectedCategory] = useState(initialFilters?.category || 'All');
  const [priceRange, setPriceRange] = useState(initialFilters?.priceRange || { min: 0, max: 10000 });
  const [quantityRange, setQuantityRange] = useState(initialFilters?.quantityRange || { min: 0, max: 1000 });
  const [selectedBrand, setSelectedBrand] = useState(initialFilters?.brand || 'All Brands');

  const sortOptions = ['Relevance', 'Price: Low - High', 'Price: High - Low'];
  const categoryOptions = ['All', 'SEEDS', 'FERTILIZERS', 'PESTICIDES'];
  const brandOptions = ['All Brands', 'Ramban Combo Fertilizers', 'Ugaoo', 'Plant Care'];

  // Sync internal state with initialFilters when modal opens or filters are cleared externally
  useEffect(() => {
    if (visible) {
      const newFilters = initialFilters || {};
      setSelectedSort(newFilters.sort || 'Relevance');
      setSelectedCategory(newFilters.category || 'All');
      setPriceRange(newFilters.priceRange || { min: 0, max: 10000 });
      setQuantityRange(newFilters.quantityRange || { min: 0, max: 1000 });
      setSelectedBrand(newFilters.brand || 'All Brands');
    }
  }, [visible, initialFilters]);

  const hasActiveFilters = selectedSort !== 'Relevance' || 
                          selectedCategory !== 'All' || 
                          selectedBrand !== 'All Brands' ||
                          priceRange.min !== 0 ||
                          priceRange.max !== 10000 ||
                          quantityRange.min !== 0 ||
                          quantityRange.max !== 1000;

  const handleClearFilters = () => {
    setSelectedSort('Relevance');
    setSelectedCategory('All');
    setPriceRange({ min: 0, max: 10000 });
    setQuantityRange({ min: 0, max: 1000 });
    setSelectedBrand('All Brands');
  };

  const handleApply = () => {
    onApply({
      sort: selectedSort,
      category: selectedCategory,
      priceRange,
      quantityRange,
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
          <View style={styles.headerLeft}>
            <Typography variant="textLg" style={styles.headerTitle}>
              Filters
            </Typography>
            {hasActiveFilters && (
              <TouchableOpacity onPress={handleClearFilters} style={styles.clearButton}>
                <Typography variant="textSm" style={styles.clearButtonText}>
                  Clear All
                </Typography>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Typography variant="textLg" style={styles.closeIcon}>✕</Typography>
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

          {/* Price Section */}
          <View style={styles.section}>
            <Typography variant="textMd" style={styles.sectionTitle}>
              Price Range
            </Typography>
            <View style={styles.rangeContainer}>
              <Typography variant="textSm" style={styles.rangeText}>
                ₹{priceRange.min} - ₹{priceRange.max}
              </Typography>
              <RangeSlider
                min={0}
                max={10000}
                minValue={priceRange.min}
                maxValue={priceRange.max}
                onMinChange={(value) => setPriceRange(prev => ({ ...prev, min: value }))}
                onMaxChange={(value) => setPriceRange(prev => ({ ...prev, max: value }))}
              />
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
              <RangeSlider
                min={0}
                max={1000}
                minValue={quantityRange.min}
                maxValue={quantityRange.max}
                onMinChange={(value) => setQuantityRange(prev => ({ ...prev, min: value }))}
                onMaxChange={(value) => setQuantityRange(prev => ({ ...prev, max: value }))}
              />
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontWeight: '600',
  },
  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearButtonText: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  closeButton: {
    padding: 4,
  },
  closeIcon: {
    fontSize: 20,
    color: theme.colors.gray[700],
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
    fontWeight: '500',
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
