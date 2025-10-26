import React from 'react';
import {
  View,
  Text,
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

const FertilizerCalculatorCropSelectionScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const handleCropSelect = (crop: any) => {
    (navigation as any).navigate('FertilizerCalculator', { selectedCrop: crop });
  };
  const { data, isLoading } = useGetCropsQuery();

  const renderCropItem = (crop: any) => (
    <View key={crop.id} style={styles.card}>
      <TouchableOpacity
        style={[
          styles.cropButton,
        ]}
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

          }}
        />
      </TouchableOpacity>
      <Typography variant="textSm" style={styles.cropName}>
        {crop.name.replace(/_/g, ' ').replace(/\b\w/g, (l:any) => l.toUpperCase())}
      </Typography>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <BackIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('features.fertilizerCalculator')}
          </Typography>
        </View>
      </View>

      <View style={styles.content}>
        <Typography variant="textLg" style={styles.sectionTitle}>
          {t('features.chooseACrop')}
        </Typography>
        <Typography variant="textSm" style={styles.sectionDescription}>
          {t('features.chooseCropDescription')}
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
    fontWeight: 'bold',
    color: theme.colors.gray[900],
  },
  title: {
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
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
  cropItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 20,
  },
  cropIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.gray[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  cropIcon: {
    width: 50,
    height: 50,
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
  selectedCropButton: {
    backgroundColor: theme.colors.secondary[600],
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  imageWrapper: {
    borderRadius: 50,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  cropName: {
    textAlign: 'center',
    fontSize: 14,
    color: theme.colors.gray[900],
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});

export default FertilizerCalculatorCropSelectionScreen;
