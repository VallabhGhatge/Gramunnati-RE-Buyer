import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, FlatList, Dimensions, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import theme from '../theme';
import SearchIcon from '../assets/icons/SearchIcon';
import BackIcon from '../assets/icons/BackIcon';
import FilterIcon from '../assets/icons/FilterIcon';
import FiltersModal from '../components/common/FiltersModal';
import { useGetProductsQuery } from '../redux/apis/auth.api';
import ProductCard from '../components/common/ProductCard';

const { width } = Dimensions.get('window');

const ProductListingsScreen = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const sortOptions = [t('products.all'), t('products.lowToHighPrice'), t('products.popularity')];
  
  const { category, cropType, productCategory } = route.params || {};
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSort, setSelectedSort] = useState(t('products.all'));
  const [showFilters, setShowFilters] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data: productsData, isLoading, refetch } = useGetProductsQuery({
    page,
    limit: 10,
    category,
    cropType,
    productCategory,
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleLoadMore = useCallback(() => {
    if (productsData?.r?.data?.pagination && 
        page < productsData.r.data.pagination.totalPages) {
      setPage(prev => prev + 1);
    }
  }, [page, productsData?.r?.data?.pagination]);

  const products = productsData?.r?.data?.data || [];

  const renderProductCard = ({ item }: { item: any }) => (
    <ProductCard
      title={item.productName}
      image={item.variants[0]?.variantFiles?.[0]?.url}
      subtitle2= {`${item.variants.length} Variants`}
      price={(() => {
        if (!item.variants?.length) return "N/A";

        const prices = item.variants.map((v:any) => Number(v.price) || 0);
        const min = Math.min(...prices);
        const max = Math.max(...prices);

        return min === max ? `₹${min}` : `₹${min} - ₹${max}`;
      })()}
      category={item.category}
      productId={item.id}
      variantId={item.variants[0]?.id}
      onPress={() => (navigation as any).navigate('ProductDetail', { 
        productId: item.id, 
        variantId: item.variants[0]?.id 
      })}
      // addToCartButton={true}
      // onPressAddToCart={()=>console.log("Add to cart")}
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="textLg" style={styles.headerTitle}>
          {category || cropType || t('products.products')}
        </Typography>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.searchContainer}>
        <View style={{ flex: 1 }}>
          <Input
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('products.searchPlaceholder')}
            startIcon={<SearchIcon />}
          />
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <FilterIcon width={20} height={20} color={theme.colors.gray[600]} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProductCard}
        keyExtractor={(item) => `${item.id}`}
        numColumns={2}
        columnWrapperStyle={styles.productRow}
        contentContainerStyle={styles.productList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary[600]]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <Typography variant="textLg" style={styles.emptyText}>
                {t('products.noProductsFound')}
              </Typography>
              <Typography variant="textMd" style={styles.emptySubtext}>
                {t('products.tryAdjustingFilters')}
              </Typography>
            </View>
          ) : null
        }
      />

      <FiltersModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(filters) => {
          setAppliedFilters(filters);
          setShowFilters(false);
        }}
      />
    </SafeAreaView>
  );
};

export default ProductListingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontWeight: '600',
  },
  headerRight: {
    width: 32,
  },
  searchContainer: {
    paddingHorizontal:14,
    flexDirection:'row',
    gap:12
  },
  filterButton: {
    width: 44,
    height: 44,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  sortContainer: {
    paddingHorizontal: 14
  },
  sortOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.gray[50],
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  selectedSortOption: {
    backgroundColor: theme.colors.primary[100],
    borderColor: theme.colors.primary[300],
  },
  sortOptionText: {
    color: theme.colors.gray[600],
  },
  selectedSortOptionText: {
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  productList: {
    paddingHorizontal: 14,
    paddingBottom: 20,
  },
  productRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: theme.colors.gray[600],
    marginBottom: 8,
  },
  emptySubtext: {
    color: theme.colors.gray[500],
    textAlign: 'center',
  },
});
