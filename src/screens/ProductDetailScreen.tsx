import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Dimensions,
  SafeAreaView,
  FlatList
} from 'react-native';
import { SafeAreaView as SafeAreaViewProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import BagIcon from '../assets/icons/BagIcon';
import { useGetProductDetailQuery, useGetComboDetailQuery, useAddToCartMutation, useAddToWishlistMutation, useRemoveFromWishlistMutation } from '../redux/apis/auth.api';
import { useDispatch, useSelector } from 'react-redux';
import { addCartItem } from '../redux/slices/cart.slice';
import { addWishlistItem, removeWishlistItem } from '../redux/slices/wishlist.slice';
import { RootState } from '../redux/store';
import StatusModal from '../components/common/StatusModal';
import CommonHeader from '../components/common/CommonHeader';

const { width } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { productId, variantId, comboId, itemType } = route.params;
  const isCombo = itemType === 'combo' || !!comboId;
  
  const [selectedVariantId, setSelectedVariantId] = useState(variantId);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const dispatch = useDispatch();

  const [statusVisible, setStatusVisible] = useState(false);
  const [statusVariant, setStatusVariant] = useState<'success' | 'warning' | 'error'>('success');
  const [statusTitle, setStatusTitle] = useState('');
  const [statusDescription, setStatusDescription] = useState<string | undefined>(undefined);

  // Fetch product or combo data based on type
  const { data: productData, isLoading: isProductLoading, refetch: refetchProduct } = useGetProductDetailQuery(
    { productId, variantId: selectedVariantId },
    { skip: isCombo } // Skip if it's a combo
  );

  const { data: comboData, isLoading: isComboLoading, refetch: refetchCombo } = useGetComboDetailQuery(
    { comboId: comboId! },
    { skip: !isCombo } // Skip if it's not a combo
  );

  const isLoading = isCombo ? isComboLoading : isProductLoading;
  const refetch = isCombo ? refetchCombo : refetchProduct;

  const [addToCart, { isLoading: isAddingToCart }] = useAddToCartMutation();
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();
  
  // const totalItems = useSelector((state: RootState) => state.cart.totalItems);
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);

  // Extract data based on type (product or combo)
  const product = !isCombo ? productData?.r?.data : null;
  const combo = isCombo ? comboData?.r?.data : null;
  
  const productDetails = product?.product as { description?: string; variants?: any[] } | undefined;
  const images: any[] = isCombo 
    ? (combo?.comboFiles || []).concat(combo?.comboItems?.flatMap((item: any) => item.product.variants?.[0]?.variantFiles || []) || [])
    : product?.variantFiles || [];
  const otherVariants = productDetails?.variants || [];
  
  const isInWishlist = !isCombo && wishlistItems.some(item => item.variantId === selectedVariantId);
  
  // Check if current variant has an offer (for regular products)
  const currentVariant = otherVariants.find((v: any) => v.id === selectedVariantId);
  const hasOffer = isCombo 
    ? (combo?.comboPercent || 0) > 0
    : (currentVariant?.offerPercentage || 0) > 0;
  const offerPrice = isCombo 
    ? (hasOffer ? combo?.comboPrice : null)
    : (hasOffer ? currentVariant?.finalPrice : null);
  const originalPrice = isCombo 
    ? (hasOffer ? combo?.totalPrice : null)
    : (hasOffer ? currentVariant?.price : null);

  const handleVariantChange = (newVariantId: number) => {
    setSelectedVariantId(newVariantId);
    setCurrentImageIndex(0);
  };

  const handleWishlistToggle = async () => {
    try {
      if (isInWishlist) {
        await removeFromWishlist(selectedVariantId).unwrap();
        dispatch(removeWishlistItem(selectedVariantId));
        setStatusVariant('success');
        setStatusTitle(t('productDetail.removedFromWishlist'));
        setStatusDescription(t('productDetail.itemRemovedFromWishlist'));
      } else {
        const result = await addToWishlist(selectedVariantId).unwrap();
        // Create wishlist item structure
        const wishlistItem = {
          id: result.r.data.id,
          userId: result.r.data.userId,
          variantId: result.r.data.variantId,
          createdAt: result.r.data.createdAt,
          createdBy: result.r.data.createdBy,
          variant: {
            id: selectedVariantId,
            variantName: product?.variantName || '',
            description: product?.description || '',
            stock: product?.stock || 0,
            tags: product?.tags || [],
            productId: product?.productId || 0,
            createdAt: product?.createdAt || '',
            updatedAt: product?.updatedAt || '',
            isActive: product?.isActive || true,
            status: product?.status || 'ACTIVE',
            price: product?.price || 0,
            product: {
              id: product?.product.id || 0,
              productName: product?.product.productName || '',
              category: product?.product.category || '',
              status: 'ACTIVE',
              isActive: true,
              sellerId: 0,
              createdAt: '',
              updatedAt: '',
              uploadedAt: '',
              uploadedBy: '',
              deactivationInfo: null,
              rejectionInfo: null,
              productMasterId: product?.product.id || 0,
            },
            variantFiles: product?.variantFiles || [],
          },
        };
        dispatch(addWishlistItem(wishlistItem));
        setStatusVariant('success');
        setStatusTitle(t('productDetail.addedToWishlist'));
        setStatusDescription(t('productDetail.itemAddedToWishlist'));
      }
      setStatusVisible(true);
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      setStatusVariant('error');
      setStatusTitle(t('common.error'));
      setStatusDescription(t('wishlist.failedToUpdate'));
      setStatusVisible(true);
    }
  };

  const handleAddToCart = async () => {
    try {
      const cartPayload = isCombo 
        ? [{ comboId: comboId, quantity: quantity }]
        : [{ variantId: selectedVariantId, quantity: quantity }];

      const result = await addToCart(cartPayload).unwrap();

      if (result.s.s) {
        // Add to local cart state
        const cartItem = {
          ...result.r.data[0],
          productName: isCombo ? combo?.comboName : product?.product?.productName,
          variantName: isCombo ? `${combo?.comboItems?.length || 0} Items` : product?.variantName,
          imageUrl: images[0]?.url
        };
        dispatch(addCartItem(cartItem));
        // Show success modal
        // setStatusVariant('success');
        // setStatusTitle('Item added to cart successfully!');
        // setStatusDescription(undefined);
        // setStatusVisible(true);
      }
    } catch (error) {
      console.error('Failed to add item to cart:', error);
      setStatusVariant('error');
      setStatusTitle(t('productDetail.failedToAddToCart'));
      setStatusDescription(t('newAddress.pleaseTryAgain'));
      setStatusVisible(true);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    // Navigate to checkout or cart screen
    navigation.navigate('Bag');
  };

  const renderImageDots = () => (
    <View style={styles.imageDotsContainer}>
      {images.map((_, index) => (
        <View
          key={index}
          style={[
            styles.imageDot,
            { backgroundColor: index === currentImageIndex ? theme.colors.primary[500] : theme.colors.gray[300] }
          ]}
        />
      ))}
    </View>
  );

  const renderVariantButtons = () => {
    // Create array with current variant and other variants
    // const allVariants = [
    //   {
    //     id: product?.id,
    //     variantName: product?.variantName || 'Current',
    //     price: product?.price
    //   },
    //   ...otherVariants.map((variant: any) => ({
    //     id: variant.id,
    //     variantName: variant.variantName,
    //     price: variant?.price // Use current product price as fallback
    //   }))
    // ];

    // console.log("OTHER", otherVariants, )
    // console.log("ALL", allVariants)
    const allVariants= otherVariants
    return (
      <View style={styles.variantSection}>
        <Typography variant="textMd" style={styles.sectionTitle}>
          {t('productDetail.chooseVariant')}
        </Typography>
        <View style={styles.variantButtonsContainer}>
          {allVariants.map((variant: any) => (
            <TouchableOpacity
              key={variant.id}
              style={[
                styles.variantButton,
                selectedVariantId === variant.id && styles.selectedVariantButton
              ]}
              onPress={() => handleVariantChange(variant.id)}
            >
              <Typography
                variant="textSm"
                style={[
                  styles.variantButtonText,
                  selectedVariantId === variant.id && styles.selectedVariantButtonText
                ]}
              >
                ₹{variant.finalPrice ||variant.price || product?.price}
              </Typography>
              <Typography
                variant="textXs"
                style={[
                  styles.variantButtonSubtext,
                  selectedVariantId === variant.id && styles.selectedVariantButtonSubtext
                ]}
              >
                {variant.variantName}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderQuantitySelector = () => (
    <View style={styles.quantitySection}>
      <Typography variant="textMd" style={styles.sectionTitle}>
        Quantity
      </Typography>
      <View style={styles.quantityContainer}>
        <TouchableOpacity 
          style={styles.quantityButton}
          onPress={() => setQuantity(Math.max(1, quantity - 1))}
        >
          <Typography variant="textLg" style={styles.quantityButtonText}>-</Typography>
        </TouchableOpacity>
        <View style={styles.quantityDisplay}>
          <Typography variant="textMd" style={styles.quantityText}>{quantity}</Typography>
        </View>
        <TouchableOpacity 
          style={styles.quantityButton}
          onPress={() => setQuantity(quantity + 1)}
        >
          <Typography variant="textLg" style={styles.quantityButtonText}>+</Typography>
        </TouchableOpacity>
      </View>
    </View>
  );

  const rawDescription = useMemo(() => {
    if (isCombo) {
      return combo?.description || '';
    }
    if (product?.description && typeof product.description === 'string') {
      return product.description;
    }
    if (productDetails?.description && typeof productDetails.description === 'string') {
      return productDetails.description;
    }
    return '';
  }, [isCombo, combo?.description, product?.description, productDetails?.description]);

  const descriptionPoints = useMemo(() => {
    if (!rawDescription) {
      return [];
    }

    const segments = rawDescription
      .split(/\r?\n+/)
      .map((segment: string) => segment.trim())
      .filter(Boolean);

    if (segments.length === 0) {
      return [];
    }

    if (segments.length === 1) {
      const single = segments[0]
        .split(/(?<=[.?!])\s+/)
        .map((segment: string) => segment.trim())
        .filter(Boolean);
      return single.length > 1 ? single : segments;
    }

    return segments;
  }, [rawDescription]);

  const renderComboItems = () => {
    if (!isCombo || !combo?.comboItems) {
      return null;
    }

    return (
      <View style={styles.comboItemsSection}>
        <Typography variant="textMd" style={styles.sectionTitle}>
          {t('productDetail.comboItems') || 'Combo Items'} ({combo.comboItems.length})
        </Typography>
        <View style={styles.comboItemsContainer}>
          {combo.comboItems.map((item: any, index: number) => {
            const variant = item.product.variants?.[0];
            return (
              <View key={`${item.id}-${index}`} style={styles.comboItem}>
                <Image
                  source={{ uri: item.fileUrl }}
                  style={styles.comboItemImage}
                  resizeMode="cover"
                />
                <View style={styles.comboItemDetails}>
                  <Typography variant="textSm" style={styles.comboItemName}>
                    {item.product.productName}
                  </Typography>
                  {variant && (
                    <Typography variant="textXs" style={styles.comboItemVariant}>
                      {variant.variantName}
                    </Typography>
                  )}
                  <Typography variant="textXs" style={styles.comboItemPrice}>
                    ₹{variant?.price || 0}
                  </Typography>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderDescription = () => {
    if (!rawDescription) {
      return null;
    }

    const renderAsList = descriptionPoints.length > 1;

    return (
      <View style={styles.descriptionSection}>
        <Typography variant="textMd" style={styles.sectionTitle}>
          Description
        </Typography>
        {renderAsList ? (
          <View style={styles.bulletPointsContainer}>
            {descriptionPoints.map((point: string, index: number) => (
              <View key={`${point}-${index}`} style={styles.bulletPoint}>
                <View style={styles.bulletDot} />
                <Typography variant="textXs" style={styles.bulletText}>
                  {point}
                </Typography>
              </View>
            ))}
          </View>
        ) : (
          <Typography variant="textXs" style={styles.bulletText}>
            {rawDescription}
          </Typography>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaViewProvider style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Typography variant="textLg">Loading...</Typography>
        </View>
      </SafeAreaViewProvider>
    );
  }

  if (!product && !combo) {
    return (
      <SafeAreaViewProvider style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Typography variant="textLg">{isCombo ? 'Combo not found' : 'Product not found'}</Typography>
        </View>
      </SafeAreaViewProvider>
    );
  }

  return (
    <SafeAreaViewProvider style={styles.container} edges={['top']}>
      <CommonHeader 
        title={isCombo ? combo?.comboName : product?.product?.productName}
        showBackButton={true}
        onWishlistPress={isCombo ? undefined : handleWishlistToggle}
        onCartPress={() => navigation.navigate('Bag')}
        isInWishlist={isInWishlist}
      />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Product Image Section */}
        <View style={styles.imageSection}>
          <FlatList
            data={images}
            keyExtractor={(_, index) => String(index)}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const { contentOffset, layoutMeasurement } = event.nativeEvent;
              const index = Math.round(contentOffset.x / layoutMeasurement.width);
              if (index !== currentImageIndex) setCurrentImageIndex(index);
            }}
            renderItem={({ item }) => (
              <View style={styles.imageSlide}>
                <Image
                  source={{ uri: item?.url }}
                  style={styles.productImage}
                  resizeMode="contain"
                />
              </View>
            )}
          />
          {renderImageDots()}

          {/* Image Action Buttons */}
          <View style={styles.imageActions}>
            <TouchableOpacity style={styles.imageActionButton} onPress={handleWishlistToggle}>
              <HeartIcon color={isInWishlist ? '#FF4444' : theme.colors.gray[500]} filled={isInWishlist} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.imageActionButton}>
              {/* Share icon would go here */}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.fullscreenButton}>
            {/* Fullscreen icon would go here */}
          </TouchableOpacity>
        </View>

        {/* Product Details */}
        <View style={styles.productDetails}>
          <Typography variant="textXl" style={styles.productName}>
            {isCombo ? combo?.comboName : product?.product?.productName}
          </Typography>
          
          {/* <Typography variant="textSm" style={styles.productSubtitle}>
            {product.description}
          </Typography> */}
          
          {/* <View style={styles.ratingContainer}>
            <Typography variant="textSm" style={styles.rating}>
              ⭐ 4.0/5 (45 reviews)
            </Typography>
          </View> */}
          
          <View style={styles.priceContainer}>
            <Typography variant="textSm" style={styles.priceLabel}>
              Price
            </Typography>
            <View style={styles.priceRow}>
              <Typography variant="textXl" style={styles.price}>
                ₹{offerPrice || (isCombo ? combo?.comboPrice : product?.price)}
              </Typography>
              {originalPrice && (
                <Typography variant="textLg" style={styles.originalPrice}>
                  ₹{originalPrice}
                </Typography>
              )}
            </View>
            {hasOffer && (
              <View style={styles.offerBadge}>
                <Typography variant="textXs" style={styles.offerBadgeText}>
                  {isCombo ? `${combo?.comboPercent}% OFF` : 'SPECIAL OFFER'}
                </Typography>
              </View>
            )}
            
          </View>
        </View>

        {/* Combo Items - show for combos */}
        {isCombo && renderComboItems()}

        {/* Variant Selection - show for regular products only */}
        {!isCombo && renderVariantButtons()}

        {/* Quantity Selection */}
        {renderQuantitySelector()}

        {/* Description */}
        {renderDescription()}
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity 
          style={[styles.addToCartButton, isAddingToCart && styles.disabledButton]} 
          onPress={handleAddToCart}
          disabled={isAddingToCart}
        >
          <Typography variant="textMd" style={styles.addToCartButtonText}>
            {isAddingToCart ? 'Adding...' : 'Add to Cart'}
          </Typography>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.buyNowButton, isAddingToCart && styles.disabledButton]} 
          onPress={handleBuyNow}
          disabled={isAddingToCart}
        >
          <Typography variant="textMd" style={styles.buyNowButtonText}>
            {isAddingToCart ? 'Adding...' : 'Buy Now'}
          </Typography>
        </TouchableOpacity>
      </View>

      <StatusModal 
        visible={statusVisible}
        variant={statusVariant}
        title={statusTitle}
        description={statusDescription}
        primaryText={'Ok'}
        onPrimary={() => setStatusVisible(false)}
        onClose={() => setStatusVisible(false)}
      />
    </SafeAreaViewProvider>
  );
};

export default ProductDetailScreen;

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
    backgroundColor: theme.colors.gray[50],
  },
  backButton: {
    padding: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    padding: 4,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: theme.colors.error[500],
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  cartBadgeText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 10,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Add padding to prevent content from being hidden behind buttons
  },
  imageSection: {
    backgroundColor: theme.colors.gray[50],
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },
  productImage: {
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: 12,
  },
  imageDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  imageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  imageActions: {
    position: 'absolute',
    top: 20,
    right: 20,
    gap: 8,
  },
  imageSlide: {
    width: width,
    alignItems: 'center',
  },
  imageActionButton: {
    width: 32,
    height: 32,
    backgroundColor: theme.colors.gray[100],
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullscreenButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 32,
    height: 32,
    backgroundColor: theme.colors.gray[100],
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productDetails: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
  },
  productName: {
    fontWeight: '600',
    marginBottom: 4,
    color: theme.colors.gray[900],
  },
  productSubtitle: {
    color: theme.colors.gray[500],
    marginBottom: 12,
    lineHeight: 20,
    fontWeight:400
  },
  ratingContainer: {
    marginBottom: 16,
  },
  rating: {
    color: theme.colors.gray[600],
  },
  priceContainer: {
    alignItems: 'flex-start',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  price: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  originalPrice: {
    textDecorationLine: 'line-through',
    color: theme.colors.gray[400],
    fontWeight: '400',
  },
  offerBadge: {
    backgroundColor: theme.colors.error[100],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
  },
  offerBadgeText: {
    color: theme.colors.error[600],
    fontWeight: '600',
  },
  priceLabel: {
    color: theme.colors.gray[500],
    marginTop: 2,
    fontWeight: 400
  },
  variantSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
    color: theme.colors.gray[900],
  },
  variantButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  variantButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[50],
    borderWidth: 1.5,
    borderColor: theme.colors.gray[200],
    alignItems: 'center',
    minWidth: 80,
  },
  selectedVariantButton: {
    backgroundColor: theme.colors.gray[50],
    borderColor: theme.colors.primary[600],
  },
  variantButtonText: {
    fontWeight: '500',
    color: theme.colors.primary[800],
  },
  selectedVariantButtonText: {
    // color: 'white',
  },
  variantButtonSubtext: {
    color: theme.colors.primary[800],
    marginTop: 2,
  },
  selectedVariantButtonSubtext: {
    // color: theme.colors.gray[200],
  },
  descriptionSection: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  subsectionTitle: {
    fontWeight: '500',
    marginBottom: 8,
    color: theme.colors.gray[700],
  },
  bulletPointsContainer: {
    gap: 6,
  },
  bulletPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.gray[600],
    marginTop: 6,
  },
  bulletText: {
    flex: 1,
    color: theme.colors.gray[500],
    fontWeight:400
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: theme.colors.gray[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    color:'white',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 34, // Extra padding for safe area
    backgroundColor: theme.colors.gray[100],
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
    gap: 12,
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: 'white',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  addToCartButtonText: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  buyNowButton: {
    flex: 1,
    backgroundColor: theme.colors.primary[600],
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyNowButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  quantitySection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: theme.colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  quantityButtonText: {
    color: theme.colors.gray[700],
    fontWeight: '600',
  },
  quantityDisplay: {
    minWidth: 60,
    height: 40,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  quantityText: {
    color: theme.colors.gray[900],
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  comboItemsSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  comboItemsContainer: {
    gap: 12,
  },
  comboItem: {
    flexDirection: 'row',
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  comboItemImage: {
    width: 60,
    height: 60,
    borderRadius: 6,
    backgroundColor: theme.colors.gray[200],
  },
  comboItemDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  comboItemName: {
    fontWeight: '600',
    color: theme.colors.gray[900],
    marginBottom: 2,
  },
  comboItemVariant: {
    color: theme.colors.gray[600],
    marginBottom: 4,
  },
  comboItemPrice: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
});
