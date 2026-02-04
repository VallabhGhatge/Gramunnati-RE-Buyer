import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useGetFarmListQuery } from '../redux/apis/auth.api';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import { NavigationService } from '../utils/NavigationService';

interface Farm {
  id: number;
  farmName: string;
  gatNumber: string;
  area: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  crops: Array<{ id: number; name: string; image_url: string }>;
}

const FarmDetailsScreen = () => {
  const { t } = useTranslation();
  const { data: farmListData, isLoading, refetch, isFetching } = useGetFarmListQuery({ page: 1, limit: 10 });
  const [refreshing, setRefreshing] = useState(false);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleAddNewFarm = () => {
    NavigationService.navigate('AddFarmDetails');
  };

  const handleEditFarm = (farm: Farm) => {
    NavigationService.navigate('AddFarmDetails', {
      farm: {
        id: farm.id,
        farmName: farm.farmName,
        gatNumber: farm.gatNumber,
        area: farm.area,
        crops: farm.crops,
      },
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const farms = farmListData?.r?.data?.data || [];

  const formatCrops = (crops: Array<{ id: number; name: string; image_url: string }>) => {
    if (crops.length === 0) return '';
    if (crops.length <= 3) {
      return crops.map(crop => crop.name).join(', ');
    }
    const firstThree = crops.slice(0, 3).map(crop => crop.name).join(', ');
    const remaining = crops.length - 3;
    return `${firstThree}, +${remaining}`;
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
            {t('profile.farmDetails')}
          </Typography>
        </View>

        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || isFetching}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary[600]}
            colors={[theme.colors.primary[600]]}
          />
        }
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Typography variant="textMd" style={styles.loadingText}>
              {t('common.loading')}
            </Typography>
          </View>
        ) : farms.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Typography variant="textMd" style={styles.emptyText}>
              {t('farmDetails.noFarms')}
            </Typography>
          </View>
        ) : (
          <View style={styles.farmsList}>
            {farms.map((farm) => (
              <View key={farm.id} style={styles.farmCard}>
                <View style={styles.farmCardContent}>
                  <View style={styles.farmInfo}>
                    <Typography variant="textLg" style={styles.farmName}>
                      {farm.farmName}
                    </Typography>
                    <Typography variant="textSm" style={styles.farmDetail}>
                      {t('farmDetails.gatNumber')}: {farm.gatNumber}
                    </Typography>
                    <Typography variant="textSm" style={styles.farmDetail}>
                      {t('farmDetails.area')}: {farm.area}
                    </Typography>
                    <Typography variant="textSm" style={styles.farmDetail}>
                      {t('farmDetails.crops')}: {formatCrops(farm.crops)}
                    </Typography>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEditFarm(farm)}
                  activeOpacity={0.7}
                >
                  <Typography variant="textMd" style={styles.editButtonText}>
                    {t('common.edit')}
                  </Typography>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Add New Farm Button */}
      <View style={styles.buttonContainer}>
        <Button
          title={t('farmDetails.addNewFarm')}
          onPress={handleAddNewFarm}
          style={styles.addButton}
        />
      </View>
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
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: theme.colors.gray[600],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: theme.colors.gray[600],
  },
  farmsList: {
    gap: 16,
    paddingBottom: 20,
  },
  farmCard: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  farmCardContent: {
    marginBottom: 12,
  },
  farmInfo: {
    gap: 8,
  },
  farmName: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 4,
  },
  farmDetail: {
    color: theme.colors.gray[700],
    fontWeight: '400',
  },
  editButton: {
    backgroundColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  editButtonText: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  addButton: {
    backgroundColor: theme.colors.primary[600],
  },
});

export default FarmDetailsScreen;

