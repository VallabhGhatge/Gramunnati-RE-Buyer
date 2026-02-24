import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, FlatList, Dimensions, RefreshControl, ActivityIndicator } from 'react-native';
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
import Button from '../components/ui/Button';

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
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const processedDataRef = useRef<string>('');
  const isFirstSearchEffect = useRef(true);

  // Debounce search query
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);

      // On the very first run (initial render), don't clear products.
      // Previously this cleared `allProducts` once the first data came in,
      // which made the list appear empty until the user refreshed.
      if (isFirstSearchEffect.current) {
        isFirstSearchEffect.current = false;
        return;
      }

      // When user actually changes the search, reset pagination and cached products
      setPage(1);
      setAllProducts([]);
      processedDataRef.current = '';
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset when filters change
  useEffect(() => {
    setPage(1);
    setAllProducts([]);
    processedDataRef.current = '';
  }, [appliedFilters]);

  const { data: productsData, isLoading, refetch, isFetching } = useGetProductsQuery({
    page,
    limit: 10,
    category,
    cropType,
    productCategory: appliedFilters?.category || productCategory,
    search: debouncedSearchQuery,
    priceMin: appliedFilters?.priceRange?.min,
    priceMax: appliedFilters?.priceRange?.max,
    priceOrder: appliedFilters?.sort,
    quantityMin: appliedFilters?.quantityRange?.min,
    quantityMax: appliedFilters?.quantityRange?.max,
  });

  // Accumulate products when new data arrives
  useEffect(() => {
    const dataKey = `${page}-${productsData?.r?.data?.data?.length || 0}`;
    
    console.log('📦 Effect triggered:', {
      hasData: !!productsData?.r?.data?.data,
      dataLength: productsData?.r?.data?.data?.length,
      page,
      allProductsLength: allProducts.length,
      isLoading,
      isFetching,
      dataKey,
      processedKey: processedDataRef.current
    });

    if (productsData?.r?.data?.data && dataKey !== processedDataRef.current) {
      const newProducts = productsData.r.data.data;
      console.log('📦 Processing products:', newProducts.length);
      processedDataRef.current = dataKey;
      
      if (page === 1) {
        // First page - replace all products
        console.log('📦 Setting products for page 1');
        setAllProducts(newProducts);
      } else {
        // Subsequent pages - append new products
        console.log('📦 Appending products for page', page);
        setAllProducts(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const uniqueNewProducts = newProducts.filter((p: any) => !existingIds.has(p.id));
          console.log('📦 Adding', uniqueNewProducts.length, 'unique products');
          return [...prev, ...uniqueNewProducts];
        });
      }
    }
  }, [productsData, page, isLoading, isFetching]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    setAllProducts([]);
    processedDataRef.current = ''; // Reset processed data tracking
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleLoadMore = () => {
    const totalPages = productsData?.r?.data?.totalPages;
    if (totalPages && page < totalPages && !isFetching) {
      setPage(prev => prev + 1);
    }
  };

  const products = allProducts;
  const totalPages = productsData?.r?.data?.totalPages || 0;
  const hasMorePages = totalPages > 0 && page < totalPages;

  console.log('🎨 Rendering:', {
    productsLength: products.length,
    isLoading,
    isFetching,
    page,
    totalPages,
    hasMorePages,
    shouldShowList: !isLoading || page > 1,
    apiDataLength: productsData?.r?.data?.data?.length
  });

  const renderProductCard = ({ item }: { item: any }) => {
    // Handle different item types
    if (item.type === 'combo') {
      // Fallback image logic: Use comboFiles first, then first variant's variantFiles
      const comboImage = item.comboFiles?.[0]?.url || 
                        item.comboItems?.[0]?.variants?.[0]?.variantFiles?.[0]?.url;
      
      return (
        <ProductCard
          title={item.comboName}
          image={comboImage}
          subtitle2={`${item.comboItems?.length || 0} Items`}
          price={`₹${item.comboPrice}`}
          originalPrice={item.comboPercent > 0 ? `₹${item.totalPrice}` : undefined}
          // showOffer={item.comboPercent > 0}
          category="Combo"
          comboId={item.id}
          itemType="combo"
          comboPercent={item.comboPercent}
          onPress={() => {
            (navigation as any).navigate('ProductDetail', { 
              comboId: item.id,
              itemType: 'combo'
            });
          }}
          showWishlistButton={false}
        />
      );
    }

    // Handle regular products
    const firstVariant = item.variants?.[0];
    const hasOffer = firstVariant?.offers?.length > 0 && firstVariant.offers[0]?.offerPrice;
    
    const prices = item.variants?.map((v:any) => {
      const offerPrice = v?.offers?.[0]?.offerPrice;
      return Number(offerPrice || v.finalPrice || v.price) || 0;
    }) || [];
    
    const min = prices.length > 0 ? Math.min(...prices) : 0;
    const max = prices.length > 0 ? Math.max(...prices) : 0;

    return (
      <ProductCard
        title={item.productName}
        image={item.variants?.[0]?.variantFiles?.[0]?.url}
        subtitle2={item.variants?.length ? `${item.variants.length} Variants` : undefined}
        price={prices.length === 0 ? "N/A" : (min === max ? `₹${min}` : `₹${min} - ₹${max}`)}
        originalPrice={hasOffer ? `₹${firstVariant.price}` : undefined}
        showOffer={hasOffer}
        category={item.category}
        productId={item.id}
        variantId={item.variants?.[0]?.id}
        onPress={() => (navigation as any).navigate('ProductDetail', { 
          productId: item.id, 
          variantId: item.variants[0]?.id 
        })}
        itemType="product"
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="textLg" style={styles.headerTitle}>
          {category || cropType || t('products.products')}
        </Typography>
        {appliedFilters && (
          <TouchableOpacity 
            onPress={() => {
              setAppliedFilters(null);
              setPage(1);
              setAllProducts([]);
            }}
            style={styles.clearFiltersButton}
          >
            <Typography variant="textSm" style={styles.clearFiltersText}>
              Clear
            </Typography>
          </TouchableOpacity>
        )}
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

      {/* Loading Indicator - Show when initially loading */}
      {isLoading && page === 1 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[600]} />
          <Typography variant="textMd" style={styles.loadingText}>
            Loading products...
          </Typography>
        </View>
      )}

      {/* Products List */}
      {!isLoading || page > 1 ? (
        <FlatList
          data={products}
          renderItem={renderProductCard}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          numColumns={2}
          columnWrapperStyle={products.length > 0 ? styles.productRow : undefined}
          contentContainerStyle={styles.productList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.colors.primary[600]]}
            />
          }
          ListEmptyComponent={
            !isLoading && !isFetching ? (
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
          ListFooterComponent={
            hasMorePages ? (
              <View style={styles.loadMoreContainer}>
                {isFetching && page > 1 ? (
                  <ActivityIndicator size="small" color={theme.colors.primary[600]} />
                ) : (
                  <Button
                    variant="outline"
                    title="Load More"
                    onPress={handleLoadMore}
                    disabled={isFetching}
                  />
                )}
              </View>
            ) : products.length > 0 ? (
              <View style={styles.endMessageContainer}>
                <Typography variant="textSm" style={styles.endMessageText}>
                  You've reached the end
                </Typography>
              </View>
            ) : null
          }
        />
      ) : null}

      <FiltersModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(filters) => {
          setAppliedFilters(filters);
          setPage(1); // Reset to page 1 when filters are applied
          setShowFilters(false);
        }}
        initialFilters={appliedFilters}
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
  clearFiltersButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: theme.colors.primary[50],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
  clearFiltersText: {
    color: theme.colors.primary[700],
    fontWeight: '600',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: theme.colors.gray[600],
    marginTop: 12,
  },
  loadMoreContainer: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  endMessageContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  endMessageText: {
    color: theme.colors.gray[500],
    fontStyle: 'italic',
  },
});
