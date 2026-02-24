import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Image, Dimensions, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { useGetWishlistQuery, useRemoveFromWishlistMutation, useClearWishlistMutation } from '../redux/apis/auth.api';
import { setWishlistItems, removeWishlistItem, clearWishlist, type WishlistItem } from '../redux/slices/wishlist.slice';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import HeartIcon from '../assets/icons/HeartIcon';
import Button from '../components/ui/Button';
import Coconut from '../assets/images/Coconut.png';
import BackIcon from '../assets/icons/BackIcon';

const { width } = Dimensions.get('window');
const cardWidth = (width - 42) / 2; // 42 = padding (14 * 2) + gap (14)

const WishlistScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);
  
  const { data: wishlistData, isLoading, refetch } = useGetWishlistQuery();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();
  const [clearWishlistMutation] = useClearWishlistMutation();

  useEffect(() => {
    const apiData: any = (wishlistData as any)?.r?.data;
    if (apiData?.items) {
      // Transform API response items to internal WishlistItem shape
      const transformed: WishlistItem[] = apiData.items.map((item: any) => {
        const variant = item.variant ?? {};
        const product = item.product ?? {};

        return {
          id: item.id,
          userId: 0,
          variantId: variant.id,
          createdAt: item.createdAt ?? '',
          createdBy: null,
          variant: {
            id: variant.id,
            variantName: variant.name,
            description: variant.description ?? '',
            stock: variant.stock ?? 0,
            tags: [],
            productId: product.id,
            createdAt: item.createdAt ?? '',
            updatedAt: item.createdAt ?? '',
            isActive: Boolean(variant.isActive),
            status: Boolean(variant.isActive) ? 'ACTIVE' : 'INACTIVE',
            price: Number(variant.finalPrice ?? variant.originalPrice ?? 0),
            product: {
              id: product.id,
              productName: product.name,
              category: product.category ?? '',
              status: 'ACTIVE',
              isActive: true,
              sellerId: 0,
              createdAt: item.createdAt ?? '',
              updatedAt: item.createdAt ?? '',
              uploadedAt: '',
              uploadedBy: '',
              deactivationInfo: null,
              rejectionInfo: null,
              productMasterId: product.id,
            },
            variantFiles: (variant.files ?? []).map((file: any) => ({
              id: file.id,
              url: file.url,
              variantId: variant.id,
              uploadedAt: item.createdAt ?? '',
            })),
          },
        };
      });

      dispatch(setWishlistItems(transformed));
    }
  }, [wishlistData, dispatch]);

  const handleRemoveFromWishlist = async (variantId: number) => {
    try {
      await removeFromWishlist(variantId).unwrap();
      dispatch(removeWishlistItem(variantId));
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      Alert.alert(t('common.error'), t('wishlist.failedToRemove'));
    }
  };

  const handleClearWishlist = () => {
    Alert.alert(
      t('wishlist.clearWishlist'),
      t('wishlist.clearWishlistConfirm'),
      [
        { text: t('newAddress.cancel'), style: 'cancel' },
        {
          text: t('wishlist.clear'),
          style: 'destructive',
          onPress: async () => {
            try {
              await clearWishlistMutation().unwrap();
              dispatch(clearWishlist());
            } catch (error) {
              console.error('Error clearing wishlist:', error);
              Alert.alert(t('common.error'), t('wishlist.failedToClear'));
            }
          },
        },
      ]
    );
  };

  const handleProductPress = (productId: number, variantId: number) => {
    (navigation as any).navigate('ProductDetail', { 
      productId, 
      variantId 
    });
  };

  const handleAddToCart = (variantId: number) => {
    // Navigate to product detail where user can add to cart
    const item = wishlistItems.find(item => item.variantId === variantId);
    if (item) {
      handleProductPress(item.variant.productId, variantId);
    }
  };

  const renderWishlistItem = ({ item }: { item: WishlistItem }) => (
    <View style={styles.productCard}>
      <TouchableOpacity
        style={styles.productImageContainer}
        onPress={() => handleProductPress(item.variant.productId, item.variantId)}
        activeOpacity={0.7}
      >
        <Image
          source={
            item.variant.variantFiles?.[0]?.url
              ? { uri: item.variant.variantFiles[0].url }
              : Coconut as any
          }
          style={styles.productImage}
          resizeMode="cover"
        />
        <TouchableOpacity 
          style={styles.heartIcon}
          onPress={() => handleRemoveFromWishlist(item.variantId)}
        >
          <HeartIcon color="#FF4444" />
        </TouchableOpacity>
      </TouchableOpacity>
      <View style={styles.productInfo}>
        <Typography variant="textSm" style={styles.productName} numberOfLines={2}>
          {item.variant.product.productName}
        </Typography>
        <Typography variant="textXs" style={styles.productCategory}>
          {item.variant.product.category}
        </Typography>
        <Typography variant="textXs" style={styles.productCategory}>
          {item.variant.variantName}
        </Typography>
        <Typography variant="textMd" style={styles.productPrice}>
          ₹{item.variant.price}
        </Typography>
        <Button
          variant="outline"
          title={t('wishlist.addToCart')}
          onPress={() => handleAddToCart(item.variantId)}
          style={styles.addToCartButton}
        />
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <View style={styles.emptyStateIcon}>
        <HeartIcon color={theme.colors.gray[300]} size={64} />
      </View>
      <Typography variant="textLg" style={styles.emptyStateTitle}>
        {t('wishlist.noSavedItems')}
      </Typography>
      <Typography variant="textSm" style={styles.emptyStateDescription}>
        {t('wishlist.noSavedItemsDesc')}
      </Typography>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Typography variant="textLg">←</Typography>
          </TouchableOpacity>
          <Typography variant="textLg" style={styles.headerTitle}>
            {t('wishlist.myWishlist')}
          </Typography>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <Typography variant="textMd">{t('wishlist.loading')}</Typography>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
        {t('wishlist.myWishlist')}
        </Typography>
      </View>

      {wishlistItems.length === 0 ? (
        renderEmptyState()
      ) : (
        <>
          <View style={styles.contentHeader}>
            <Typography variant="textSm" style={styles.itemCount}>
              {wishlistItems.length} {wishlistItems.length === 1 ? t('wishlist.item') : t('wishlist.items')}
            </Typography>
            <TouchableOpacity onPress={handleClearWishlist}>
              <Typography variant="textSm" style={styles.clearButton}>
                {t('wishlist.clearAll')}
              </Typography>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={wishlistItems}
            renderItem={renderWishlistItem}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            contentContainerStyle={styles.productsList}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={styles.row}
          />
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  headerRight: {
    width: 32,
  },
  backButton: {
    padding: 4,
    marginRight: 12
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  headerTitle: {
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  itemCount: {
    color: theme.colors.gray[600],
  },
  clearButton: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  productsList: {
    paddingHorizontal: 14,
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: cardWidth,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  productImageContainer: {
    position: 'relative',
    height: 160,
    backgroundColor: theme.colors.gray[100],
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heartIcon: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    padding: 4,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontWeight: '600',
    marginBottom: 4,
  },
  productCategory: {
    color: theme.colors.gray[600],
    marginBottom: 4,
  },
  productPrice: {
    fontWeight: '600',
    color: theme.colors.primary[700],
    marginBottom: 8,
  },
  addToCartButton: {
    marginTop: 4,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateIcon: {
    marginBottom: 24,
  },
  emptyStateTitle: {
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateDescription: {
    color: theme.colors.gray[600],
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default WishlistScreen;
