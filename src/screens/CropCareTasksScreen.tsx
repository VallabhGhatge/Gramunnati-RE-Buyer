import React, { useState } from 'react';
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
import CheckIcon from '../assets/icons/CheckIcon';

type CropCareTasksRouteParams = {
  CropCareTasks: {
    selectedCrop: {
      id: number;
      name: string;
      image_url: string;
    };
    selectedStage: {
      id: number;
      name: string;
      description: string;
      duration: string;
    };
  };
};

type CropCareTasksRouteProp = RouteProp<CropCareTasksRouteParams, 'CropCareTasks'>;

// Mock data for crop tasks - this will be replaced with API data later
const mockCropTasks = [
  {
    id: 1,
    title: 'Soil Preparation',
    description: 'Prepare the soil by tilling and adding organic matter',
    priority: 'high',
    estimatedTime: '2-3 hours',
    completed: false,
  },
  {
    id: 2,
    title: 'Seed Treatment',
    description: 'Treat seeds with fungicide and growth promoters',
    priority: 'medium',
    estimatedTime: '30 minutes',
    completed: false,
  },
  {
    id: 3,
    title: 'Planting Depth',
    description: 'Plant seeds at the correct depth for optimal growth',
    priority: 'high',
    estimatedTime: '1-2 hours',
    completed: false,
  },
  {
    id: 4,
    title: 'Initial Watering',
    description: 'Provide adequate water immediately after planting',
    priority: 'high',
    estimatedTime: '15 minutes',
    completed: false,
  },
  {
    id: 5,
    title: 'Mulching',
    description: 'Apply mulch to retain moisture and control weeds',
    priority: 'low',
    estimatedTime: '1 hour',
    completed: false,
  },
];

const CropCareTasksScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<CropCareTasksRouteProp>();
  const { selectedCrop, selectedStage } = route.params;
  
  const [tasks, setTasks] = useState(mockCropTasks);

  const handleTaskToggle = (taskId: number) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return theme.colors.error[500];
      case 'medium':
        return theme.colors.warning[500];
      case 'low':
        return theme.colors.success[500];
      default:
        return theme.colors.gray[500];
    }
  };

  const getPriorityText = (priority: string) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;

  const renderTaskItem = (task: any) => (
    <View key={task.id} style={styles.taskCard}>
      <TouchableOpacity
        style={styles.taskContent}
        onPress={() => handleTaskToggle(task.id)}
        activeOpacity={0.7}
      >
        <View style={styles.taskInfo}>
          <View style={styles.taskHeader}>
            <Typography variant="textLg" style={styles.taskTitle}>
              {task.title}
            </Typography>
            <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(task.priority) }]}>
              <Typography variant="textXs" style={styles.priorityText}>
                {getPriorityText(task.priority)}
              </Typography>
            </View>
          </View>
          <Typography variant="textSm" style={styles.taskDescription}>
            {task.description}
          </Typography>
          <Typography variant="textXs" style={styles.taskTime}>
            Estimated time: {task.estimatedTime}
          </Typography>
        </View>
        <View style={[styles.checkbox, task.completed && styles.checkboxCompleted]}>
          {task.completed && <CheckIcon width={16} height={16} color="#ffffff" />}
        </View>
      </TouchableOpacity>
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
            {selectedStage.name}
          </Typography>
        </View>
      </View>

      <View style={styles.stageInfo}>
        <View style={styles.stageHeader}>
          <Image
            source={
              selectedCrop.image_url
                ? { uri: selectedCrop.image_url }
                : Coconut as ImageSourcePropType
            }
            style={styles.cropImage}
            resizeMode="contain"
          />
          <View style={styles.stageDetails}>
            <Typography variant="textLg" style={styles.stageName}>
              {selectedStage.name}
            </Typography>
            <Typography variant="textSm" style={styles.stageDescription}>
              {selectedStage.description}
            </Typography>
            <Typography variant="textXs" style={styles.stageDuration}>
              Duration: {selectedStage.duration}
            </Typography>
          </View>
        </View>
        
        <View style={styles.progressContainer}>
          <Typography variant="textSm" style={styles.progressText}>
            Progress: {completedTasks}/{totalTasks} tasks completed
          </Typography>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(completedTasks / totalTasks) * 100}%` }
              ]} 
            />
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Typography variant="textLg" style={styles.sectionTitle}>
          Care Tasks
        </Typography>
        
        <View style={styles.tasksList}>
          {tasks.map(renderTaskItem)}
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
  stageInfo: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  stageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cropImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  stageDetails: {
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
  progressContainer: {
    marginTop: 8,
  },
  progressText: {
    color: theme.colors.gray[700],
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary[500],
    borderRadius: 3,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    color: theme.colors.gray[900],
    marginBottom: 16,
  },
  tasksList: {
    gap: 12,
  },
  taskCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  taskInfo: {
    flex: 1,
    marginRight: 12,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  taskTitle: {
    color: theme.colors.gray[900],
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    color: '#ffffff',
    fontWeight: 500,
  },
  taskDescription: {
    color: theme.colors.gray[600],
    marginBottom: 4,
    fontWeight: 400,
  },
  taskTime: {
    color: theme.colors.gray[500],
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
});

export default CropCareTasksScreen;
