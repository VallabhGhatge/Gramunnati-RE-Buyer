import React from 'react';
import { View, Text, TouchableWithoutFeedback, Keyboard, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Image, FlatList, ImageSourcePropType } from 'react-native';
import { useTranslation } from 'react-i18next';
import Logo1 from '../assets/icons/Logo1';
import theme from '../theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import SearchIcon from '../assets/icons/SearchIcon';
import CropCareIcon from '../assets/icons/CropCareIcon';
import CropProtectionIcon from '../assets/icons/CropProtectionIcon';
import AgriAssistantIcon from '../assets/icons/AgriAssistantIcon';
import FertilizerCalculatorIcon from '../assets/icons/FertilizerCalculatorIcon';
import { useNavigation } from '@react-navigation/native';
import { useGetCropsQuery, useGetProductsQuery } from '../redux/apis/auth.api';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import Coconut from '../assets/images/Coconut.png';
import ProductCard from '../components/common/ProductCard';
import CommonHeader from '../components/common/CommonHeader';
import { useGetMe } from '../hooks/useGetMe';
const posterImageSource = require('../assets/images/Poster1.png');
const poster2ImageSource = require('../assets/images/Poster2.png');
const poster3 = require('../assets/images/poster3.png');
const posterImageDimensions = Image.resolveAssetSource(posterImageSource);
const posterHeight = 160;
const posterWidth = (posterImageDimensions.width / posterImageDimensions.height) * posterHeight;

// onPress={() => (navigation as any).navigate('ProductListings', { cropType: crop.name })}

const posters = [
  {
    backgroundColor: '#FDEEDC',
    image: posterImageSource,
    width: posterWidth,
  },
  {
    backgroundColor: '#FDEEDC',
    image: poster2ImageSource,
    width: posterWidth,
  },
  {
    backgroundColor: '#FDEEDC',
    image: posterImageSource,
    width: posterWidth,
  },
];

const HomeScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [searchValue, setSearchValue] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const flatListRef = React.useRef<FlatList>(null);
  const { data, isLoading } = useGetCropsQuery();
  const { userData } = useGetMe();
  const { data: productsData, isLoading: productsLoading } = useGetProductsQuery({
    page: 1,
    limit: 4,
    productCategory: selectedCategory === 'All' ? undefined : selectedCategory,
    search: undefined,
    priceMin: undefined,
    priceMax: undefined,
  });
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);
  const firstName = userData?.basicDetails?.firstName?.trim();

  const renderPoster = ({ item, index }: { item: any; index: number }) => (
    <View style={[styles.posterCard, { width: posterWidth, backgroundColor: item.backgroundColor }]}>
      <Image source={item.image} style={styles.posterImage} />
    </View>
  );

  const onViewableItemsChanged = React.useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  const renderPaginationDots = () => (
    <View style={styles.paginationContainer}>
      {posters.map((_, index) => (
        <View
          key={index}
          style={[
            styles.paginationDot,
            { backgroundColor: index === activeIndex ? theme.colors.primary[500] : theme.colors.gray[300] }
          ]}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <CommonHeader
        showCart={false}
        showBackButton={false}
        leftComponent={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Logo1 height={40} width={40} />
            {/* <WalletIcon /> */}
          </View>
        }
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View>
            <View style={{ paddingVertical: 4, gap: 12, paddingHorizontal: 14, }}>
              <Typography variant='textLg' style={styles.title}>
                👋🏼 {t('home.welcomeBack')}
                {firstName ? `, ${firstName}` : ''}
              </Typography>
              <Input
                value={searchValue}
                onChangeText={setSearchValue}
                placeholder={t('products.searchPlaceholder')}
                startIcon={<SearchIcon />}
              />
            </View>
            <View >
              <FlatList
                style={{ paddingLeft: 14, }}
                ref={flatListRef}
                data={posters}
                renderItem={renderPoster}
                keyExtractor={(_, index) => index.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                pagingEnabled
                snapToInterval={posterWidth + 16} // poster width + margin
                decelerationRate="fast"
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                contentContainerStyle={styles.carouselContainer}
              />
              {renderPaginationDots()}
            </View>

            <View style={styles.cropToolsContainer}>
              <Typography variant="textSm" style={styles.sectionTitle}>
                {t('home.cropTools')}
              </Typography>
              <View style={styles.cropToolsGrid}>
                <TouchableOpacity
                  style={styles.cropToolItem}
                  onPress={() => navigation.navigate('CropCareCropSelection' as never)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cropToolIconContainer}>
                    <CropCareIcon width={28} height={28} />
                  </View>
                  <Typography variant="textSm" style={styles.cropToolLabel}>
                    {t('home.cropCare')}
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cropToolItem}
                  onPress={() => navigation.navigate('CropProtection' as never)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cropToolIconContainer}>
                    <CropProtectionIcon width={28} height={24} />
                  </View>
                  <Typography variant="textSm" style={styles.cropToolLabel}>
                    {t('home.cropProtection')}
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cropToolItem}
                  onPress={() => navigation.navigate('AgriAssistant' as never)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cropToolIconContainer}>
                    <AgriAssistantIcon width={23} height={27} />
                  </View>
                  <Typography variant="textSm" style={styles.cropToolLabel}>
                    {t('home.agriAssistant')}
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cropToolItem}
                  onPress={() => navigation.navigate('FertilizerCalculatorCropSelection' as never)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cropToolIconContainer}>
                    <FertilizerCalculatorIcon width={22} height={20} />
                  </View>
                  <Typography variant="textSm" style={styles.cropToolLabel}>
                    {t('home.fertilizerCalculator')}
                  </Typography>
                </TouchableOpacity>
              </View>
            </View>

            {/* Shop by Crop Type Section */}
            <View style={styles.shopSection}>
              <View style={styles.sectionHeader}>
                <Typography variant="textSm" style={styles.sectionTitle}>
                  {t('home.shopByCropType')}
                </Typography>
                <TouchableOpacity
                  onPress={() => (navigation as any).navigate('ProductListings', { category: 'All Crops' })}
                >
                  <Typography variant="textSm" style={styles.viewAllText}>
                    {t('home.viewAll')}
                  </Typography>
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.cropTypesContainer}
              >
                {data?.r.data.map((crop, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.cropTypeItem}
                    onPress={() => (navigation as any).navigate('ProductListings', { cropType: crop.name })}
                    activeOpacity={0.7}
                  >
                    <View style={styles.cropToolIconContainer}>
                      <Image
                        source={
                          crop.image_url
                            ? { uri: crop.image_url }
                            : Coconut as ImageSourcePropType
                        }
                        style={styles.image}
                        resizeMode="contain"
                        onError={(e) => {

                        }}
                      />
                    </View>
                    <Typography variant="textSm" style={styles.cropToolLabel}>
                      {crop.name}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={[styles.posterFullCard, { width: '100%', backgroundColor: '' }]}>
              <Image source={poster3} style={styles.posterImage} />
            </View>

            {/* Shop by Category Section */}
            <View style={[styles.shopSection, { paddingVertical: 14 }]}>
              <View style={styles.sectionHeader}>
                <Typography variant="textSm" style={styles.sectionTitle}>
                  {t('home.shopByCategory')}
                </Typography>
                <TouchableOpacity
                  onPress={() => (navigation as any).navigate('ProductListings', { category: 'All Categories' })}
                >
                  <Typography variant="textSm" style={styles.viewAllText}>
                    {t('home.viewAll')}
                  </Typography>
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoriesContainer}
              >
                {[
                  { name: t('products.all'), apiValue: 'All' },
                  { name: t('home.seeds'), apiValue: 'SEEDS' },
                  { name: t('home.fertilizers'), apiValue: 'FERTILIZERS' },
                  { name: t('home.pesticides'), apiValue: 'PESTICIDES' },
                ].map((category) => (
                  <TouchableOpacity
                    key={category.name}
                    style={[
                      styles.categoryButton,
                      selectedCategory === category.apiValue && styles.selectedCategoryButton
                    ]}
                    onPress={() => setSelectedCategory(category.apiValue)}
                  >
                    <Typography
                      variant="textSm"
                      style={[
                        styles.categoryButtonText,
                        selectedCategory === category.apiValue && styles.selectedCategoryButtonText
                      ]}
                    >
                      {category.name}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.productsContainer}
              >
                {productsData?.r?.data?.data?.slice(0, 4).map((product, index) => {
                  // Handle combos
                  if (product.type === 'combo') {
                    return (
                      <ProductCard
                        key={`combo-${product.id}-${index}`}
                        title={product.comboName}
                        subtitle2={`${product.comboItems?.length || 0} Items`}
                        image={product.comboFiles?.[0]?.url}
                        price={`₹${product.comboPrice}`}
                        category="Combo"
                        comboId={product.id}
                        itemType="combo"
                        comboPercent={product.comboPercent}
                        onPress={() => {
                          // TODO: Navigate to combo detail screen when created
                          console.log('Navigate to combo:', product.id);
                        }}
                        showWishlistButton={false}
                      />
                    );
                  }

                  // Handle products
                  if (product.type === 'product') {
                    // Calculate price range and check for offers
                    if (!product.variants?.length) return null;

                    const firstVariant = product.variants[0];
                    const hasOffer = firstVariant?.offers?.length > 0 && firstVariant.offers[0]?.offerPrice;
                    const displayPrice = hasOffer 
                      ? firstVariant.offers[0].offerPrice 
                      : (firstVariant.finalPrice || firstVariant.price);
                    
                    const prices = product.variants.map(v => {
                      const offerPrice = v?.offers?.[0]?.offerPrice;
                      return Number(offerPrice || v.finalPrice || v.price) || 0;
                    });
                    const min = Math.min(...prices);
                    const max = Math.max(...prices);

                    return (
                      <ProductCard
                        key={`product-${product.id}-${index}`}
                        title={product.productName}
                        subtitle2={product.variants?.length ? `${product.variants.length} Variants` : undefined}
                        image={product.variants?.[0]?.variantFiles?.[0]?.url}
                        price={min === max ? `₹${min}` : `₹${min} - ₹${max}`}
                        originalPrice={hasOffer ? `₹${firstVariant.price}` : undefined}
                        showOffer={hasOffer}
                        category={product.category}
                        productId={product.id}
                        variantId={product.variants?.[0]?.id}
                        onPress={() => (navigation as any).navigate('ProductDetail', {
                          productId: product.id,
                          variantId: product.variants[0]?.id
                        })}
                        itemType="product"
                      />
                    );
                  }

                  return null;
                })}
              </ScrollView>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 12,
    justifyContent: 'flex-start',
    gap: 6,
  },
  title: {
    fontWeight: '500'
  },
  posterCard: {
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 16,
  },
  posterImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  posterFullCard: {
    height: 160
  },
  carouselContainer: {
    paddingLeft: 0,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cropToolsContainer: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  sectionTitle: {
    fontWeight: '600',
  },
  cropToolsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 4
  },
  cropToolItem: {
    alignItems: 'center',
    flex: 1,
  },
  cropToolIconContainer: {
    width: 66,
    height: 66,
    borderRadius: '50%',
    backgroundColor: theme.colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  cropToolLabel: {
    textAlign: 'center',
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  posterSection: {
    paddingHorizontal: 14,
    paddingTop: 20,
  },
  promotionalPosterCard: {
    backgroundColor: theme.colors.primary[800],
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  posterContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  posterText: {
    flex: 1,
  },
  posterTitle: {
    color: theme.colors.gray[50],
    fontWeight: '600',
    marginBottom: 4,
  },
  posterSubtitle: {
    color: theme.colors.gray[300],
    marginBottom: 16,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewDetailsText: {
    color: theme.colors.gray[50],
    fontWeight: '500',
  },
  posterGraphics: {
    alignItems: 'center',
    gap: 8,
  },
  vegetableIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  posterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.gray[300],
  },
  activePosterDot: {
    backgroundColor: theme.colors.primary[600],
  },
  shopSection: {
    paddingVertical: 14,
  },
  sectionHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14
  },
  viewAllText: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  cropTypesContainer: {
    gap: 16,
    paddingHorizontal: 14
  },
  cropTypeItem: {
    alignItems: 'center',
    width: 80,
  },
  cropTypeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.gray[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  cropTypeName: {
    textAlign: 'center',
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  categoriesContainer: {
    gap: 12,
    paddingHorizontal: 14,
    paddingTop: 8
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  selectedCategoryButton: {
    backgroundColor: theme.colors.primary[600],
    borderColor: theme.colors.primary[600],
  },
  categoryButtonText: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  selectedCategoryButtonText: {
    color: theme.colors.gray[50],
    fontWeight: '600',
  },
  image: {
    width: 30,
    height: 30,
    borderRadius: 30,
  },
  productsContainer: {
    paddingHorizontal: 14,
    paddingTop: 8,
    minHeight: 200
  },
});