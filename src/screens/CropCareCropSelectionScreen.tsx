import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import Coconut from '../assets/images/Coconut.png';
import { useGetCropsQuery } from '../redux/apis/auth.api';
import BackIcon from '../assets/icons/BackIcon';

const CropCareCropSelectionScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const handleCropSelect = (crop: any) => {
    (navigation as any).navigate('CropCareStages', { selectedCrop: crop });
  };

  const { data, isLoading } = useGetCropsQuery();

  const renderCropItem = (crop: any) => (
    <View key={crop.id} style={styles.card}>
      <TouchableOpacity
        style={styles.cropButton}
        onPress={() => handleCropSelect(crop)}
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
            // Handle image error if needed
          }}
        />
      </TouchableOpacity>
      <Typography variant="textSm" style={styles.cropName}>
        {crop.name.replace(/_/g, ' ').replace(/\b\w/g, (l: any) => l.toUpperCase())}
      </Typography>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <BackIcon width={24} height={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('features.cropCare')}
          </Typography>
        </View>
      </View>

      <View style={styles.content}>
        <Typography variant="textLg" style={styles.sectionTitle}>
          {t('cropCare.selectCrop')}
        </Typography>
        <Typography variant="textSm" style={styles.sectionDescription}>
          {t('cropCare.selectCropDescription')}
        </Typography>

        <View style={styles.cropsGrid}>
          {data?.r.data.map(renderCropItem)}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    color: theme.colors.gray[900],
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    color: '#333',
  },
  sectionDescription: {
    color: theme.colors.gray[600],
    marginBottom: 24,
    fontWeight: 400
  },
  cropsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    gap: 16,
  },
  card: {
    width: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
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
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  cropName: {
    textAlign: 'center',
    fontSize: 14,
    color: theme.colors.gray[900],
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});

export default CropCareCropSelectionScreen;
