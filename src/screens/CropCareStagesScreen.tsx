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
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import Coconut from '../assets/images/Coconut.png';
import BackIcon from '../assets/icons/BackIcon';
import RightArrowIcon2 from '../assets/icons/RightArrowIcon2';

type CropCareStagesRouteParams = {
  CropCareStages: {
    selectedCrop: {
      id: number;
      name: string;
      image_url: string;
    };
  };
};

type CropCareStagesRouteProp = RouteProp<CropCareStagesRouteParams, 'CropCareStages'>;

// Mock data for crop stages - this will be replaced with API data later
const mockCropStages = [
  {
    id: 1,
    name: 'Planting',
    description: 'Initial planting and seed preparation',
    duration: '1-2 weeks',
    image_url: null,
  },
  {
    id: 2,
    name: 'Vegetative Growth',
    description: 'Early growth and development phase',
    duration: '4-6 weeks',
    image_url: null,
  },
  {
    id: 3,
    name: 'Flowering',
    description: 'Flower formation and pollination',
    duration: '2-3 weeks',
    image_url: null,
  },
  {
    id: 4,
    name: 'Fruiting',
    description: 'Fruit development and maturation',
    duration: '6-8 weeks',
    image_url: null,
  },
  {
    id: 5,
    name: 'Harvesting',
    description: 'Harvest and post-harvest care',
    duration: '1-2 weeks',
    image_url: null,
  },
];

const CropCareStagesScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<CropCareStagesRouteProp>();
  const { selectedCrop } = route.params;

  const handleStageSelect = (stage: any) => {
    (navigation as any).navigate('CropCareTasks', { 
      selectedCrop, 
      selectedStage: stage 
    });
  };

  const renderStageItem = (stage: any) => (
    <TouchableOpacity
      key={stage.id}
      style={styles.stageCard}
      onPress={() => handleStageSelect(stage)}
      activeOpacity={0.7}
    >
      <View style={styles.stageContent}>
        <View style={styles.stageInfo}>
          <Typography variant="textLg" style={styles.stageName}>
            {stage.name}
          </Typography>
          <Typography variant="textSm" style={styles.stageDescription}>
            {stage.description}
          </Typography>
          <Typography variant="textXs" style={styles.stageDuration}>
            Duration: {stage.duration}
          </Typography>
        </View>
        <View style={styles.arrowContainer}>
          <RightArrowIcon2 width={16} height={16} color={theme.colors.gray[600]} />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <BackIcon width={24} height={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {selectedCrop.name.replace(/_/g, ' ').replace(/\b\w/g, (l: any) => l.toUpperCase())}
          </Typography>
        </View>
      </View>

      <View style={styles.cropInfo}>
        <Image
          source={
            selectedCrop.image_url
              ? { uri: selectedCrop.image_url }
              : Coconut as ImageSourcePropType
          }
          style={styles.cropImage}
          resizeMode="contain"
        />
        <Typography variant="textLg" style={styles.cropName}>
          {selectedCrop.name.replace(/_/g, ' ').replace(/\b\w/g, (l: any) => l.toUpperCase())} Care Guide
        </Typography>
        <Typography variant="textSm" style={styles.cropDescription}>
          Select a growth stage to view specific care tasks and recommendations
        </Typography>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Typography variant="textLg" style={styles.sectionTitle}>
          Growth Stages
        </Typography>
        
        <View style={styles.stagesList}>
          {mockCropStages.map(renderStageItem)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
    backgroundColor: '#ffffff',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    color: theme.colors.gray[900],
  },
  cropInfo: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  cropImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
  },
  cropName: {
    color: theme.colors.gray[900],
    marginBottom: 8,
    textAlign: 'center',
  },
  cropDescription: {
    color: theme.colors.gray[600],
    textAlign: 'center',
    fontWeight: 400,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    color: theme.colors.gray[900],
    marginBottom: 16,
  },
  stagesList: {
    gap: 12,
  },
  stageCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  stageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stageInfo: {
    flex: 1,
  },
  stageName: {
    color: theme.colors.gray[900],
    marginBottom: 4,
  },
  stageDescription: {
    color: theme.colors.gray[600],
    marginBottom: 4,
    fontWeight: 400,
  },
  stageDuration: {
    color: theme.colors.primary[600],
    fontWeight: 500,
  },
  arrowContainer: {
    marginLeft: 12,
  },
});

export default CropCareStagesScreen;
