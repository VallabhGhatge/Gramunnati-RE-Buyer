import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert, Modal, FlatList, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useCreateFarmMutation, useUpdateFarmMutation } from '../redux/apis/auth.api';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import { NavigationService } from '../utils/NavigationService';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../types/home-stack-param.type';
import { useGetMe } from '../hooks/useGetMe';

interface Crop {
  id: number;
  name: string;
  image_url: string;
}

type AddFarmDetailsScreenRouteProp = RouteProp<RootStackParamList, 'AddFarmDetails'>;

const AddFarmDetailsScreen = () => {
  const { t } = useTranslation();
  const route = useRoute<AddFarmDetailsScreenRouteProp>();
  const { farm } = route.params || {};
  const isEditMode = !!farm;

  const [createFarm, { isLoading: isCreating }] = useCreateFarmMutation();
  const [updateFarm, { isLoading: isUpdating }] = useUpdateFarmMutation();
  const { userData, isLoading: cropsLoading } = useGetMe();
  
  const isLoading = isCreating || isUpdating;

  const [formData, setFormData] = useState({
    farmName: '',
    gatNumber: '',
    area: '',
    cropIds: [] as number[],
  });

  const [showCropModal, setShowCropModal] = useState(false);
  const [cropSearchText, setCropSearchText] = useState('');

  // Initialize form data if editing
  useEffect(() => {
    if (farm) {
      setFormData({
        farmName: farm.farmName || '',
        gatNumber: farm.gatNumber || '',
        area: farm.area || '',
        cropIds: farm.crops?.map(crop => crop.id) || [],
      });
    }
  }, [farm]);

  const myCrops = (userData?.cropDetails || []) as Crop[];

  const filteredCrops = myCrops.filter(crop =>
    crop.name.toLowerCase().includes(cropSearchText.toLowerCase())
  );

  const selectedCrops = myCrops.filter(crop => formData.cropIds.includes(crop.id));

  const formatSelectedCrops = () => {
    if (selectedCrops.length === 0) return '';
    if (selectedCrops.length <= 3) {
      return selectedCrops.map(crop => crop.name).join(', ');
    }
    const firstThree = selectedCrops.slice(0, 3).map(crop => crop.name).join(', ');
    const remaining = selectedCrops.length - 3;
    return `${firstThree}, +${remaining}`;
  };

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleCropSelection = (cropId: number) => {
    setFormData(prev => ({
      ...prev,
      cropIds: prev.cropIds.includes(cropId)
        ? prev.cropIds.filter(id => id !== cropId)
        : [...prev.cropIds, cropId],
    }));
  };

  const handleSaveFarm = async () => {
    if (!formData.farmName.trim()) {
      Alert.alert(t('common.error'), t('farmDetails.farmNameRequired'));
      return;
    }
    if (!formData.gatNumber.trim()) {
      Alert.alert(t('common.error'), t('farmDetails.gatNumberRequired'));
      return;
    }
    if (!formData.area.trim()) {
      Alert.alert(t('common.error'), t('farmDetails.areaRequired'));
      return;
    }
    if (formData.cropIds.length === 0) {
      Alert.alert(t('common.error'), t('farmDetails.cropsRequired'));
      return;
    }

    try {
      if (isEditMode && farm) {
        // Update existing farm
        const result = await updateFarm({
          farmId: farm.id,
          farmData: {
            farmName: formData.farmName,
            gatNumber: formData.gatNumber,
            area: formData.area,
            cropIds: formData.cropIds,
          },
        }).unwrap();

        if (result.s.s) {
          Alert.alert(t('common.success'), t('farmDetails.farmUpdatedSuccessfully'), [
            {
              text: t('common.ok'),
              onPress: () => {
                NavigationService.goBack();
              },
            },
          ]);
        } else {
          Alert.alert(t('common.error'), result.s.m || t('farmDetails.failedToUpdateFarm'));
        }
      } else {
        // Create new farm
        const result = await createFarm({
          farmName: formData.farmName,
          gatNumber: formData.gatNumber,
          area: formData.area,
          cropIds: formData.cropIds,
        }).unwrap();

        if (result.s.s) {
          Alert.alert(t('common.success'), t('farmDetails.farmCreatedSuccessfully'), [
            {
              text: t('common.ok'),
              onPress: () => {
                NavigationService.goBack();
              },
            },
          ]);
        } else {
          Alert.alert(t('common.error'), result.s.m || t('farmDetails.failedToCreateFarm'));
        }
      }
    } catch (error) {
      console.error(isEditMode ? 'Update farm error:' : 'Create farm error:', error);
      Alert.alert(
        t('common.error'),
        isEditMode ? t('farmDetails.failedToUpdateFarm') : t('farmDetails.failedToCreateFarm')
      );
    }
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
            {isEditMode ? t('farmDetails.editFarmDetails') : t('farmDetails.addFarmDetails')}
          </Typography>
        </View>

        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Form Fields */}
        <View style={styles.formSection}>
          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('farmDetails.farmName')}
            </Typography>
            <Input
              value={formData.farmName}
              onChangeText={(value) => handleInputChange('farmName', value)}
              placeholder={t('farmDetails.enterFarmName')}
            />
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('farmDetails.gatNumber')}
            </Typography>
            <Input
              value={formData.gatNumber}
              onChangeText={(value) => handleInputChange('gatNumber', value)}
              placeholder={t('farmDetails.enterGatNumber')}
            />
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('farmDetails.area')}
            </Typography>
            <Input
              value={formData.area}
              onChangeText={(value) => handleInputChange('area', value)}
              placeholder={t('farmDetails.enterArea')}
            />
          </View>

          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.inputLabel}>
              {t('farmDetails.addCrops')}
            </Typography>
            <TouchableOpacity
              style={styles.cropInput}
              onPress={() => setShowCropModal(true)}
              activeOpacity={0.7}
            >
              <Typography
                variant="textMd"
                style={[
                  styles.cropInputText,
                  { color: selectedCrops.length > 0 ? theme.colors.gray[900] : theme.colors.gray[500] }
                ]}
                numberOfLines={1}
              >
                {selectedCrops.length > 0 ? formatSelectedCrops() : t('farmDetails.selectCrops')}
              </Typography>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.buttonContainer}>
        <Button
          title={t('common.save')}
          onPress={handleSaveFarm}
          loading={isLoading}
          style={styles.saveButton}
        />
      </View>

      {/* Crop Selection Modal */}
      <Modal
        visible={showCropModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCropModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Typography variant="textLg" style={styles.modalTitle}>
                {t('farmDetails.selectCrops')}
              </Typography>
              <TouchableOpacity
                onPress={() => {
                  setShowCropModal(false);
                  setCropSearchText('');
                }}
                style={styles.closeButton}
              >
                <Typography variant="textMd" style={styles.closeButtonText}>
                  {t('common.done')}
                </Typography>
              </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
              <Input
                value={cropSearchText}
                onChangeText={setCropSearchText}
                placeholder={t('farmDetails.searchCrops')}
                style={styles.searchInput}
              />
            </View>

            {cropsLoading ? (
              <View style={styles.loadingContainer}>
                <Typography variant="textMd" style={styles.loadingText}>
                  {t('common.loading')}
                </Typography>
              </View>
            ) : (
              <FlatList
                data={filteredCrops}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => {
                  const isSelected = formData.cropIds.includes(item.id);
                  return (
                    <TouchableOpacity
                      style={[
                        styles.cropItem,
                        isSelected && styles.selectedCropItem
                      ]}
                      onPress={() => toggleCropSelection(item.id)}
                      activeOpacity={0.7}
                    >
                      <Typography
                        variant="textMd"
                        style={[
                          styles.cropItemText,
                          isSelected && styles.selectedCropItemText
                        ]}
                      >
                        {item.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Typography>
                      {isSelected && (
                        <View style={styles.checkmark}>
                          <Typography variant="textSm" style={styles.checkmarkText}>
                            ✓
                          </Typography>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                }}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Typography variant="textMd" style={styles.emptyText}>
                      {t('farmDetails.noCropsFound')}
                    </Typography>
                  </View>
                }
              />
            )}
          </View>
        </View>
      </Modal>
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
  formSection: {
    paddingTop: 20,
    gap: 20,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
  cropInput: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  cropInputText: {
    fontWeight: '400',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  saveButton: {
    backgroundColor: theme.colors.primary[600],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  modalTitle: {
    color: theme.colors.gray[900],
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  searchInput: {
    marginBottom: 0,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  loadingText: {
    color: theme.colors.gray[600],
  },
  cropItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  selectedCropItem: {
    backgroundColor: theme.colors.primary[50],
  },
  cropItemText: {
    color: theme.colors.gray[900],
    fontWeight: '400',
  },
  selectedCropItemText: {
    color: theme.colors.primary[700],
    fontWeight: '500',
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: theme.colors.gray[600],
  },
});

export default AddFarmDetailsScreen;

