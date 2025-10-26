import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Image, Alert, ImageSourcePropType } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useGetCropsQuery, useSaveCropsMutation } from '../redux/apis/auth.api';
import { useGetMe } from '../hooks/useGetMe';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import { NavigationService } from '../utils/NavigationService';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../types/home-stack-param.type';
import Coconut from '../assets/images/Coconut.png';

interface Crop {
  id: number;
  name: string;
  image_url: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

type CropDetailsScreenRouteProp = RouteProp<RootStackParamList, 'CropDetails'>;

const CropDetailsScreen = () => {
  const { t } = useTranslation();
  const route = useRoute<CropDetailsScreenRouteProp>();
  const { cropDetails } = route.params || {};

  const { data: cropsData, isLoading: cropsLoading } = useGetCropsQuery();
  const [saveCrops, { isLoading: saveLoading }] = useSaveCropsMutation();
  const { refetch: refetchUserData } = useGetMe();

  const [selectedCrops, setSelectedCrops] = useState<number[]>([]);

  useEffect(() => {
    // Initialize with user's current crops if available
    if (cropDetails && cropDetails.length > 0) {
      const userCropIds = cropDetails.map(crop => crop.id);
      setSelectedCrops(userCropIds);
    } else {
      setSelectedCrops([]);
    }
  }, [cropDetails]);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const toggleCropSelection = (cropId: number) => {
    setSelectedCrops(prev => {
      if (prev.includes(cropId)) {
        return prev.filter(id => id !== cropId);
      } else {
        return [...prev, cropId];
      }
    });
  };

  const handleUpdateCrops = async () => {
    try {
      const result = await saveCrops(selectedCrops).unwrap();
      if (result.s.s) {
        // Refetch user data to get updated crop details
        await refetchUserData();
        Alert.alert(t('common.success'), t('cropDetails.cropsUpdatedSuccessfully'));
        NavigationService.goBack();
      } else {
        Alert.alert(t('common.error'), result.s.m || t('cropDetails.failedToUpdateCrops'));
      }
    } catch (error) {
      console.error('Update crops error:', error);
      Alert.alert(t('common.error'), t('cropDetails.failedToUpdateCrops'));
    }
  };

  const crops = cropsData?.r?.data || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('profile.cropDetails')}
        </Typography>
        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Typography variant="textMd" style={styles.subtitle}>
          {t('crop.selectYourCrops')}
        </Typography>

        {cropsLoading ? (
          <View style={styles.loadingContainer}>
            <Typography variant="textMd" style={styles.loadingText}>
              {t('cropDetails.loadingCrops')}
            </Typography>
          </View>
        ) : (
          // <View style={styles.cropsGrid}>
          //   {crops.map((crop: Crop) => (
          //     <TouchableOpacity
          //       key={crop.id}
          //       style={[
          //         styles.cropItem,
          //         selectedCrops.includes(crop.id) && styles.cropItemSelected
          //       ]}
          //       onPress={() => toggleCropSelection(crop.id)}
          //       activeOpacity={0.7}
          //     >
          //       <Image 
          //         source={{ uri: crop.image_url }} 
          //         style={styles.cropImage}
          //       />
          //       <Typography variant="textSm" style={styles.cropName}>
          //         {crop.name}
          //       </Typography>
          //     </TouchableOpacity>
          //   ))}
          // </View>
          <View style={styles.grid}>
            {crops.map((crop) => {
              const isSelected = selectedCrops.includes(crop.id);
              return (
                <View key={crop.id} style={styles.card}>
                  <TouchableOpacity
                    style={[
                      styles.cropButton,
                      isSelected && styles.selectedCropButton
                    ]}
                    onPress={() => toggleCropSelection(crop.id)}
                    activeOpacity={0.7}
                  >
                    <Image
                      source={
                        crop.image_url
                          ? { uri: crop.image_url }
                          : Coconut as ImageSourcePropType
                      }
                      style={styles.image}
                      resizeMode="contain"
                      onError={(e) => {

                      }}
                    />
                  </TouchableOpacity>
                  <Typography variant="textSm" style={styles.cropName}>
                    {crop.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Typography>
                </View>
              );
            })}
          </View>
        )}

        {/* Update Button */}
        <View style={styles.buttonContainer}>
          <Button
            title={t('cropDetails.updateYourCrops')}
            onPress={handleUpdateCrops}
            loading={saveLoading}
            style={styles.updateButton}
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
  card: {
    width: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: theme.colors.gray[500],
  },
  cropsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  cropItem: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  cropItemSelected: {
    backgroundColor: theme.colors.primary[50],
    borderWidth: 2,
    borderColor: theme.colors.primary[600],
  },
  cropImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
  },
  cropName: {
    color: theme.colors.gray[700],
    textAlign: 'center',
    fontWeight: '500',
  },
  buttonContainer: {
    marginTop: 32,
    marginBottom: 40,
  },
  updateButton: {
    backgroundColor: theme.colors.primary[600],
  },
  cropButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: theme.colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  selectedCropButton: {
    backgroundColor: theme.colors.secondary[600],
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 24,
  },
});

export default CropDetailsScreen;
