import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useGetOrdersQuery } from '../redux/apis/auth.api';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import SearchIcon from '../assets/icons/SearchIcon';
import BackIcon from '../assets/icons/BackIcon';
import { ArrowRightIcon } from 'lucide-nativewind';
import CommonHeader from '../components/common/CommonHeader';

type FilterType = 'all' | 'ongoing' | 'completed' | 'canceled';

const OrdersScreen = ({ navigation }: any) => {
  const { t } = useTranslation();
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');
  const [page, setPage] = useState(1);
  const limit = 10;

  const {
    data: ordersData,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetOrdersQuery({
    page,
    limit,
    statusFilter: selectedFilter === 'all' ? undefined : selectedFilter,
  });

  const orders = ordersData?.r?.data?.data || [];
  const totalPages = ordersData?.r?.data?.totalPages || 0;

  const filterOptions = [
    { key: 'all', label: t('orders.all') },
    { key: 'ongoing', label: t('orders.ongoing') },
    { key: 'completed', label: t('orders.completed') },
    { key: 'canceled', label: t('orders.cancelled') },
  ] as const;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'placed':
        return theme.colors.gray[200];
      case 'shipped':
        return '#F59E0B';
      case 'delivered':
        return '#10B981';
      case 'canceled':
        return '#EF4444';
      default:
        return theme.colors.gray[500];
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'placed':
        return t('orders.shipped');
      case 'shipped':
        return t('orders.shipped');
      case 'delivered':
        return t('orders.delivered');
      case 'canceled':
        return t('orders.cancelled');
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const dayWithSuffix = day === 1 || day === 21 || day === 31 ? `${day}st` :
      day === 2 || day === 22 ? `${day}nd` :
        day === 3 || day === 23 ? `${day}rd` :
          `${day}th`;
    return `${dayWithSuffix} ${month}, ${year}`;
  };

  const getTotalQuantity = (items: any[]) => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  const handleOrderPress = (orderId: number) => {
    navigation.navigate('OrderDetail', { orderId });
  };

  const renderOrderCard = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => handleOrderPress(item.orderId)}
      activeOpacity={0.7}
    >
      <View style={styles.orderCardContent}>
        <View style={styles.productImageContainer}>
          <Image
            source={{ uri: item.items[0]?.file?.url }}
            style={styles.productImage}
            resizeMode="cover"
          />
        </View>
        <View style={styles.orderInfo}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
          </View>
          <Typography variant="textSm" style={styles.productName}>
            {item.items?.map((it: any) => it?.itemName).filter(Boolean).join(", ") || "Product"}
          </Typography>
          <Typography variant="textXs" style={styles.orderDetails}>
            {getTotalQuantity(item.items)} {t('orders.qty')} | {t('orders.orderId')}: {item.orderNumber} | {formatDate(item.placedAt)}
          </Typography>
          <TouchableOpacity
            style={styles.viewDetailsContainer}
            onPress={() => handleOrderPress(item.orderId)}
          >
            <Typography variant="textXs" style={styles.viewDetailsText}>
              {t('profile.viewDetails')}
            </Typography>
            <ArrowRightIcon color={theme.colors.primary[600]} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Typography variant="textLg" style={styles.emptyStateText}>
        {t('orders.noOrdersFound')}
      </Typography>
      <Typography variant="textSm" style={styles.emptyStateSubtext}>
        {selectedFilter === 'all'
          ? t('orders.noOrdersYet')
          : `${t('orders.no')} ${selectedFilter} ${t('orders.ordersFound')}`
        }
      </Typography>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backButton}>
            <BackIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('orders.myOrders')}
          </Typography>
        </View>

       <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, }}>
          <TouchableOpacity style={styles.headerIcon}>
            <HeartIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <WalletIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <SearchIcon color={theme.colors.gray[500]} />
          <Typography variant="textMd" style={styles.searchPlaceholder}>
            {t('orders.searchOrders')}
          </Typography>
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterContainer}>
        <View style={styles.filterContent}>
          {filterOptions.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedFilter === filter.key && styles.filterChipActive,
              ]}
              onPress={() => {
                setSelectedFilter(filter.key);
                setPage(1);
              }}
            >
              <Typography
                variant="textSm"
                style={[
                  styles.filterChipText,
                  selectedFilter === filter.key && styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Orders List */}
      <View style={styles.ordersContainer}>
        <FlatList
          data={orders}
          renderItem={renderOrderCard}
          keyExtractor={(item) => item.orderId.toString()}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor={theme.colors.primary[600]}
            />
          }
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={[
            styles.ordersList,
            orders.length === 0 && styles.emptyList,
          ]}
        />
      </View>
    </SafeAreaView>
  );
};

export default OrdersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerIcon: {
    // padding: 8,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    backgroundColor: theme.colors.gray[50],
    borderColor: theme.colors.gray[200],
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchPlaceholder: {
    color: theme.colors.gray[500],
    fontWeight: 400
  },
  filterContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  filterContent: {
    flexDirection: 'row',
    gap: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 25,
    backgroundColor: theme.colors.gray[50],
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary[600],
    borderColor: theme.colors.primary[600],
  },
  filterChipText: {
    color: theme.colors.gray[600],
    fontWeight: '500',
    fontSize: 14,
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  ordersContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  ordersList: {
    paddingBottom: 20,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  orderCard: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[200]
  },
  orderCardContent: {
    flexDirection: 'row',
    gap: 12,
  },
  productImageContainer: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[200],
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  orderInfo: {
    flex: 1,
    gap: 4,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '400',
  },
  productName: {
    fontWeight: '800',
    color: theme.colors.gray[900],
    marginBottom: 4,
  },
  orderDetails: {
    color: theme.colors.gray[500],
    marginBottom: 8,
    fontWeight: '400'
  },
  viewDetailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  viewDetailsText: {
    color: theme.colors.primary[600],
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    color: theme.colors.gray[700],
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    color: theme.colors.gray[500],
    textAlign: 'center',
  },
}); 