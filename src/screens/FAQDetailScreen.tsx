import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import BackIcon from '../assets/icons/BackIcon';
import { TouchableOpacity } from 'react-native';
import theme from '../theme';

type FAQDetailRouteParams = {
  FAQDetail: {
    question: string;
    answer: string;
  };
};

type FAQDetailRouteProp = RouteProp<FAQDetailRouteParams, 'FAQDetail'>;

const FAQDetailScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<FAQDetailRouteProp>();
  const { question, answer } = route.params;

  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackPress}
          activeOpacity={0.7}
        >
          <BackIcon width={24} height={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('features.agriAssistant')}
        </Typography>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.questionContainer}>
          <Typography variant="displayXs" style={styles.question}>
            {question}
          </Typography>
        </View>

        <View style={styles.answerContainer}>
          <Typography variant="textSm" style={styles.answer}>
            {answer}
          </Typography>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.gray[50],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    color: theme.colors.gray[900],
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  questionContainer: {
    paddingTop: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 16,
  },
  question: {
    color: theme.colors.gray[900],
    lineHeight: 28,
  },
  answerContainer: {
    paddingTop: 20,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    marginBottom: 20,
  },
  answer: {
    color: theme.colors.gray[600],
    lineHeight: 24,
    fontWeight:400
  },
});

export default FAQDetailScreen;
