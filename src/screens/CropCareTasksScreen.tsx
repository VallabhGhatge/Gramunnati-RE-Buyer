import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import RenderHtml from 'react-native-render-html';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';

const { width: screenWidth } = Dimensions.get('window');

type CropCareTasksRouteParams = {
  CropCareTasks: {
    selectedCrop: {
      id: number;
      name: string;
      image_url: string;
    };
    currentTask: {
      id: number;
      taskTitle: string;
      taskInstructions: string;
      whetherCondition?: string;
    };
  };
};

type CropCareTasksRouteProp = RouteProp<CropCareTasksRouteParams, 'CropCareTasks'>;

const CropCareTasksScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<CropCareTasksRouteProp>();
  const { currentTask } = route.params;

  const renderTaskContent = () => {
    if (!currentTask) {
      return (
        <View style={styles.errorContainer}>
          <Typography variant="textLg" style={styles.errorText}>
            {t('cropCare.noTaskDataAvailable')}
          </Typography>
        </View>
      );
    }

    return (
      <View style={styles.taskContent}>
        <Typography variant="displayXs" style={styles.mainTaskTitle}>
          {currentTask.taskTitle}
        </Typography>

        <View style={styles.nutshellSection}>
          <Typography variant="textLg" style={styles.nutshellTitle}>
            {t('cropCare.inANutshell')}
          </Typography>
          <Typography variant="textMd" style={styles.nutshellContent}>
            {t('cropCare.thisTaskIsFor')} {currentTask.taskTitle.toLowerCase()}
          </Typography>
        </View>

        <View style={styles.instructionsSection}>
          <Typography variant="textLg" style={styles.instructionsTitle}>
            {t('cropCare.taskInstructions')}
          </Typography>
          <RenderHtml
            contentWidth={screenWidth - 80} // Account for padding
            source={{ html: currentTask.taskInstructions }}
            tagsStyles={{
              p: {
                fontSize: 16,
                color: theme.colors.gray[700],
                lineHeight: 24,
                margin: 0,
                marginBottom: 8,
              },
              ol: {
                margin: 0,
                paddingLeft: 0,
              },
              li: {
                fontSize: 16,
                color: theme.colors.gray[700],
                lineHeight: 24,
                marginBottom: 8,
              },
            }}
          />
        </View>

        {currentTask.whetherCondition && (
          <View style={styles.weatherSection}>
            <Typography variant="textLg" style={styles.weatherTitle}>
              {t('cropCare.weatherConditions')}
            </Typography>
            <RenderHtml
              contentWidth={screenWidth - 80} // Account for padding
              source={{ html: currentTask.whetherCondition }}
              tagsStyles={{
                p: {
                  fontSize: 16,
                  color: theme.colors.gray[700],
                  lineHeight: 24,
                  margin: 0,
                  marginBottom: 8,
                },
                ol: {
                  margin: 0,
                  paddingLeft: 0,
                },
                li: {
                  fontSize: 16,
                  color: theme.colors.gray[700],
                  lineHeight: 24,
                  marginBottom: 8,
                },
              }}
            />
          </View>
        )}
      </View>
    );
  };


  return (
    <View style={styles.container}>
      {/* Background Image */}
      <Image
        source={require('../assets/images/cropcare.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      
      {/* Header Overlay */}
      <SafeAreaView style={styles.headerOverlay}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <BackIcon width={24} height={24} color="#ffffff" />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('cropCare.title')}
          </Typography>
          <View style={styles.placeholder} />
        </View>
      </SafeAreaView>

      {/* Main Content Card */}
      <View style={styles.contentCard}>
        <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {renderTaskContent()}
        </ScrollView>
        

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '60%',
    width: '100%',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  contentCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '55%',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  taskContent: {
    paddingBottom: 40,
  },
  mainTaskTitle: {
    color: theme.colors.gray[900],
    fontWeight: 'bold',
    marginBottom: 24,
    lineHeight: 28,
  },
  nutshellSection: {
    borderWidth:1,
    borderColor:theme.colors.gray[100],
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  nutshellTitle: {
    color: theme.colors.gray[900],
    fontWeight: 'bold',
    marginBottom: 8,
  },
  nutshellContent: {
    color: theme.colors.gray[700],
    lineHeight: 20,
  },
  instructionsSection: {
    borderWidth:1,
    borderColor:theme.colors.gray[100],
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  instructionsTitle: {
    color: theme.colors.gray[900],
    fontWeight: 'bold',
    marginBottom: 16,
  },
  weatherSection: {
    borderWidth:1,
    borderColor:theme.colors.gray[100],
    borderRadius: 12,
    padding: 16,
  },
  weatherTitle: {
    color: theme.colors.gray[900],
    fontWeight: 'bold',
    marginBottom: 16,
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
    textAlign: 'center',
  },
});

export default CropCareTasksScreen;