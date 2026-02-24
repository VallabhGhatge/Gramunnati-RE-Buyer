import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Dimensions, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { useAddToWishlistMutation, useRemoveFromWishlistMutation } from '../../redux/apis/auth.api';
import { addWishlistItem, removeWishlistItem } from '../../redux/slices/wishlist.slice';
import Typography from '../ui/Typography';
import theme from '../../theme';
import HeartIcon from '../../assets/icons/HeartIcon';
import Coconut from '../../assets/images/NOTF.png';
import Button from '../ui/Button';

const { width } = Dimensions.get('window');
const cardWidth = (width - 42) / 2; // 42 = padding (14 * 2) + gap (14)

interface ProductCardProps {
  title: string;
  subtitle2?:string;
  image?: string;
  price: string;
  originalPrice?: string;
  showOffer?: boolean;
  category?: string;
  productId?: number;
  variantId?: number;
  comboId?: number;
  itemType?: 'product' | 'combo' | 'offer';
  comboPercent?: number;
  onPress?: () => void;
  addToCartButton?: boolean;
  onPressAddToCart?: () => void;
  showWishlistButton?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  title,
  subtitle2,
  image,
  price,
  originalPrice,
  showOffer = false,
  category,
  productId,
  variantId,
  comboId,
  itemType = 'product',
  comboPercent,
  onPress,
  addToCartButton = false,
  onPressAddToCart,
  showWishlistButton = true
}) => {
  const dispatch = useDispatch();
  const wishlistState = useSelector((state: RootState) => state.wishlist);
  const wishlistItems = Array.isArray(wishlistState?.items) ? wishlistState.items : [];
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const isInWishlist = variantId ? wishlistItems.some(item => item.variantId === variantId) : false;

  // Don't show wishlist for combos
  const shouldShowWishlist = showWishlistButton && itemType === 'product';

  const handleWishlistToggle = async () => {
    if (!variantId || itemType !== 'product') return;

    try {
      if (isInWishlist) {
        await removeFromWishlist(variantId).unwrap();
        dispatch(removeWishlistItem(variantId));
      } else {
        const result = await addToWishlist(variantId).unwrap();
        // Note: The API response structure might need adjustment based on actual response
        // For now, we'll create a mock wishlist item structure
        const wishlistItem = {
          id: result.r.data.id,
          userId: result.r.data.userId,
          variantId: result.r.data.variantId,
          createdAt: result.r.data.createdAt,
          createdBy: result.r.data.createdBy,
          variant: {
            id: variantId,
            variantName: title,
            description: '',
            stock: 0,
            tags: [],
            productId: productId || 0,
            createdAt: '',
            updatedAt: '',
            isActive: true,
            status: 'ACTIVE',
            price: parseFloat(price.replace('₹', '').replace(',', '')),
            product: {
              id: productId || 0,
              productName: title,
              category: category || '',
              status: 'ACTIVE',
              isActive: true,
              sellerId: 0,
              createdAt: '',
              updatedAt: '',
              uploadedAt: '',
              uploadedBy: '',
              deactivationInfo: null,
              rejectionInfo: null,
              productMasterId: productId || 0,
            },
            variantFiles: image ? [{ id: 0, url: image, variantId, uploadedAt: '' }] : [],
          },
        };
        dispatch(addWishlistItem(wishlistItem));
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      Alert.alert('Error', 'Failed to update wishlist');
    }
  };
  return (
    <View style={styles.parentCard}>
      <TouchableOpacity
        style={styles.productCard}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.productImageContainer}>
          <Image
            source={
              image
                ? { uri: image }
                : Coconut as any
            }
            style={styles.productImage}
            resizeMode="cover"
          />
          {shouldShowWishlist && (
            <TouchableOpacity 
              style={styles.heartIcon}
              onPress={handleWishlistToggle}
            >
              <HeartIcon 
                color={isInWishlist ? '#FF4444' : theme.colors.gray[500]} 
                filled={isInWishlist}
              />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.productInfo}>
          <Typography variant="textSm" style={styles.productName} numberOfLines={2}>
            {title}
          </Typography>
          {category && (
            <Typography variant="textXs" style={styles.productCategory}>
              {category}
            </Typography>
          )}
          {subtitle2 && (
            <Typography variant="textXs" style={styles.productCategory}>
              {subtitle2}
            </Typography>
          )}
          {itemType === 'combo' && comboPercent && (
            <View style={styles.comboBadge}>
              <Typography variant="textXs" style={styles.comboBadgeText}>
                {comboPercent}% OFF
              </Typography>
            </View>
          )}
          {showOffer && (
            <View style={styles.offerBadge}>
              <Typography variant="textXs" style={styles.offerBadgeText}>
                OFFER
              </Typography>
            </View>
          )}
          <View style={styles.priceContainer}>
            <Typography variant="textMd" style={styles.productPrice}>
              {price}
            </Typography>
            {originalPrice && showOffer && (
              <Typography variant="textXs" style={styles.originalPrice}>
                {originalPrice}
              </Typography>
            )}
          </View>
        </View>
      </TouchableOpacity>
      {
        addToCartButton &&
        <Button
          variant='outline'
          title='Add to Cart'
          onPress={onPressAddToCart || (() => {})}
        />
      }

    </View>
  );
};

export default ProductCard;

const styles = StyleSheet.create({
  productCard: {
    width: cardWidth,
    backgroundColor: theme.colors.gray[50],
    overflow: 'hidden',
    marginRight: 14,
  },
  parentCard: {
    width: cardWidth,
    marginRight: 14,
  },
  productImageContainer: {
    position: 'relative',
    height: 160,
    backgroundColor: theme.colors.gray[100],
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  heartIcon: {
    position: 'absolute',
    bottom: 4,
    left: 4
  },
  productInfo: {
    paddingHorizontal:12,
    paddingBottom:4
  },
  productName: {
    fontWeight: '600',
    marginBottom: 4,
  },
  productCategory: {
    color: theme.colors.gray[600],
    marginBottom: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  productPrice: {
    fontWeight: '600',
    color: theme.colors.primary[700],
  },
  originalPrice: {
    textDecorationLine: 'line-through',
    color: theme.colors.gray[400],
    fontWeight: '400',
  },
  comboBadge: {
    backgroundColor: theme.colors.primary[100],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  comboBadgeText: {
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  offerBadge: {
    backgroundColor: theme.colors.error[100],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  offerBadgeText: {
    color: theme.colors.error[600],
    fontWeight: '600',
  },
}); 