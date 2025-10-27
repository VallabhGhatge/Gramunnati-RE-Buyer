import React, { useState, useMemo } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import FAQItem from '../components/common/FAQItem';
import { useGetFAQsQuery } from '../redux/apis/faq.api';
import SearchIcon from '../assets/icons/SearchIcon';
import BackIcon from '../assets/icons/BackIcon';
import theme from '../theme';

const AgriAssistantScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: faqData, isLoading, error, refetch } = useGetFAQsQuery({
    page: 1,
    limit: 50,
    sortOrder: 'desc'
  });

  const faqs = faqData?.r?.data?.data || [];

  // Filter FAQs based on search query
  const filteredFAQs = useMemo(() => {
    if (!searchQuery.trim()) {
      return faqs;
    }
    
    const query = searchQuery.toLowerCase();
    return faqs.filter((faq) => 
      faq.question.toLowerCase().includes(query) ||
      faq.answer.toLowerCase().includes(query)
    );
  }, [faqs, searchQuery]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleFAQPress = (question: string, answer: string) => {
    (navigation as any).navigate('FAQDetail', {
      question,
      answer,
    });
  };

  const renderFAQItem = ({ item }: { item: any }) => (
    <FAQItem
      question={item.question}
      answer={item.answer}
      onPress={() => handleFAQPress(item.question, item.answer)}
    />
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Typography variant="textMd" style={styles.loadingText}>
            {t('agriAssistant.loadingFAQs')}
          </Typography>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <Typography variant="textMd" style={styles.errorText}>
            {t('agriAssistant.failedToLoadFAQs')}
          </Typography>
        </View>
      );
    }

    if (filteredFAQs.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Typography variant="textMd" style={styles.emptyText}>
            {searchQuery ? t('agriAssistant.noFAQsFound') : t('agriAssistant.noFAQsAvailable')}
          </Typography>
        </View>
      );
    }

    return (
      <FlatList
        data={filteredFAQs}
        renderItem={renderFAQItem}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.faqList}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetch}
            colors={[theme.colors.primary[500]]}
            tintColor={theme.colors.primary[500]}
          />
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackPress}
          activeOpacity={0.7}
        >
          <BackIcon width={24} height={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.title}>
          {t('features.agriAssistant')}
        </Typography>
      </View>

      <View style={styles.searchContainer}>
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t('agriAssistant.searchPlaceholder')}
          startIcon={<SearchIcon width={18} height={18} color={theme.colors.gray[500]} />}
          style={styles.searchInput}
        />
      </View>

      <View style={styles.content}>
        {renderContent()}
      </View>
    </SafeAreaView>
  );
};

export default AgriAssistantScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
    gap:12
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
  title: {
    color: theme.colors.gray[900],
  },
  searchContainer: {
    paddingHorizontal: 16,
    // paddingBottom: 16,
  },
  searchInput: {
  },
  content: {
    flex: 1,
    // paddingHorizontal: 20,
  },
  faqList: {
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: theme.colors.gray[600],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  errorText: {
    color: theme.colors.error[500],
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: theme.colors.gray[600],
    textAlign: 'center',
  },
});
