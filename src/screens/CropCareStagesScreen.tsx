import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import Coconut from '../assets/images/Coconut.png';
import BackIcon from '../assets/icons/BackIcon';
import RightArrowIcon2 from '../assets/icons/RightArrowIcon2';
import { useGetCropStagesQuery, useGetCropStageDetailsQuery } from '../redux/apis/cropCare.api';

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

// Remove mock data - we'll use API data

const CropCareStagesScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<CropCareStagesRouteProp>();
  const { selectedCrop } = route.params;
  const [selectedStageId, setSelectedStageId] = useState<number | null>(null);

  // Fetch crop stages
  const {
    data: stagesData,
    isLoading: isLoadingStages,
    error: stagesError
  } = useGetCropStagesQuery(selectedCrop.name);

  // Fetch stage details for the first stage by default
  const {
    data: stageDetailsData,
    isLoading: isLoadingStageDetails,
    error: stageDetailsError
  } = useGetCropStageDetailsQuery(selectedStageId!, {
    skip: !selectedStageId
  });

  // Set the first stage as selected when stages are loaded
  useEffect(() => {
    if (stagesData?.r?.data?.stages && stagesData.r.data.stages.length > 0 && !selectedStageId) {
      setSelectedStageId(stagesData.r.data.stages[0].id);
    }
  }, [stagesData, selectedStageId]);

  const handleStageSelect = (stage: any) => {
    setSelectedStageId(stage.id);
  };

  const handleViewTasks = () => {
    if (selectedStageId && stageDetailsData?.r?.data) {
      (navigation as any).navigate('CropCareTasks', {
        selectedCrop,
        selectedStage: {
          id: stageDetailsData.r.data.stageId,
          name: stageDetailsData.r.data.stageTitle,
          description: stageDetailsData.r.data.approxDuration,
          duration: stageDetailsData.r.data.approxDuration,
          tasks: stageDetailsData.r.data.tasks
        }
      });
    }
  };

  const renderStageItem = (stage: any) => {
    const isSelected = selectedStageId === stage.id;
    return (
      <TouchableOpacity
        key={stage.id}
        style={[
          styles.stageCard,
          isSelected && styles.selectedStageCard
        ]}
        onPress={() => handleStageSelect(stage)}
        activeOpacity={0.7}
      >
        <View style={styles.stageContent}>
          <View style={styles.stageInfo}>
            <Typography variant="textLg" style={[
              styles.stageName,
              isSelected && styles.selectedStageName
            ]}>
              {stage.stageTitle}
            </Typography>
            <Typography variant="textSm" style={[
              styles.stageDescription,
              isSelected && styles.selectedStageDescription
            ]}>
              {stage.approxDuration}
            </Typography>
          </View>
          <View style={styles.arrowContainer}>
            <RightArrowIcon2
              width={16}
              height={16}
              color={isSelected ? theme.colors.primary[500] : theme.colors.gray[600]}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoadingStages) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Typography variant="textMd" style={styles.loadingText}>
            {t('cropCare.loadingStages')}
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  if (stagesError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Typography variant="textLg" style={styles.errorText}>
            {t('cropCare.failedToLoadStages')}
          </Typography>
          <Typography variant="textSm" style={styles.errorSubtext}>
            {t('cropCare.tryAgain')}
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  const stages = stagesData?.r?.data?.stages || [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <BackIcon width={24} height={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('cropCare.title')}
          </Typography>
        </View>
        <View style={styles.selectedCropTag}>
          <Image
            source={
              selectedCrop.image_url
                ? { uri: selectedCrop.image_url }
                : require('../assets/images/Coconut.png')
            }
            style={styles.cropEmoji}
          />
          <Typography variant="textSm" style={styles.cropTagText}>
            {selectedCrop.name}
          </Typography>
        </View>
      </View>

      <View style={styles.stagesScrollContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stagesContainer}
        >
          {stages.map((stage) => (
            <TouchableOpacity
              key={stage.stageTitle}
              style={[
                styles.stagesButton,
                selectedStageId === stage.id && styles.selectedStageButton
              ]}
              onPress={() => setSelectedStageId(stage.id)}
            >
              <Typography
                variant="textSm"
                style={[
                  styles.stageButtonText,
                  selectedStageId === stage.id && styles.selectedStageButtonText
                ]}
              >
                {stage.stageTitle}
              </Typography>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.contentContainer}>
        {stageDetailsData?.r?.data?.tasks && stageDetailsData.r.data.tasks.length > 0 ? (
          <View>
            <Typography variant="displayXs" style={styles.taskTitle}>
              {stageDetailsData?.r?.data?.approxDuration}
            </Typography>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tasksContainer}
            >
              {stageDetailsData.r.data.tasks.map((task, index) => (
                <TouchableOpacity
                  key={task.id}
                  style={styles.taskCard}
                  onPress={() => {
                    (navigation as any).navigate('CropCareTasks', {
                      selectedCrop,
                      currentTask: task
                    });
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.taskImageContainer}>
                    <Image
                      source={require('../assets/images/cropcare.png')}
                      style={styles.taskImage}
                      resizeMode="cover"
                    />
                  </View>
                  <View style={styles.taskContent}>
          <Typography variant="textMd" style={{marginBottom:8}}>
            {t('cropCare.step')} {index+1} / {stageDetailsData.r.data.tasks.length}
          </Typography>
                    <Typography variant="displayXs" style={styles.taskTitle}>
                      {task.taskTitle}
                    </Typography>
                    <View style={styles.readMoreContainer}>
                      <Typography variant="textSm" style={styles.readMoreText}>
                        {t('cropCare.readMore')}
                      </Typography>
                      <RightArrowIcon2 width={16} height={16} color={theme.colors.primary[600]} />
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

        ) : (
          <View style={styles.noTasksContainer}>
            <Typography variant="textLg" style={styles.noTasksText}>
              {t('cropCare.noTasksFound')}
            </Typography>
          </View>
        )}
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  contentContainer: {
    margin: 16,
    borderRadius: 12,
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
    fontWeight: 'bold'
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
  selectedStageCard: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  selectedStageName: {
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  selectedStageDescription: {
    color: theme.colors.primary[600],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    color: theme.colors.gray[600],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    color: theme.colors.error[500],
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtext: {
    color: theme.colors.gray[600],
    textAlign: 'center',
  },
  selectedStageInfo: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
  selectedStageTitle: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: '600',
  },
  selectedStageInfoDescription: {
    color: theme.colors.gray[600],
    marginBottom: 16,
  },
  viewTasksButton: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewTasksButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    marginRight: 8,
  },
  selectedCropTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.gray[100],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  cropEmoji: {
    width: 20,
    height: 20,
  },
  cropTagText: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  stagesScrollContainer: {
    height: 60,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  stagesContainer: {
    gap: 12,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
  },
  stagesButton: {
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: theme.colors.gray[50],
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedStageButton: {
    backgroundColor: theme.colors.secondary[600],
  },
  stageButtonText: {
    color: theme.colors.gray[700],
  },
  selectedStageButtonText: {
  },
  tasksContainer: {
    paddingVertical: 16,
    gap: 12,
  },
  taskCard: {
    width: 280,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    overflow: 'hidden',
  },
  taskImageContainer: {
    height: 160,
    width: '100%',
  },
  taskImage: {
    width: '100%',
    height: '100%',
  },
  taskContent: {
    padding: 16,
    backgroundColor: '#ffffff',
  },
  taskTitle: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 12,
    lineHeight: 22,
  },
  readMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readMoreText: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  noTasksContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noTasksText: {
    color: theme.colors.gray[600],
    textAlign: 'center',
  },
});

export default CropCareStagesScreen;
