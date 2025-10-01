import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import Typography from '../ui/Typography';
import theme from '../../theme';
import HeartIcon from '../../assets/icons/HeartIcon';
import Coconut from '../../assets/images/Coconut.png';
import Button from '../ui/Button';

const { width } = Dimensions.get('window');
const cardWidth = (width - 42) / 2; // 42 = padding (14 * 2) + gap (14)

interface ProductCardProps {
  title: string;
  subtitle2?:string;
  image?: string;
  price: string;
  category?: string;
  productId?: number;
  variantId?: number;
  onPress?: () => void;
  addToCartButton?: boolean;
  onPressAddToCart?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  title,
  subtitle2,
  image,
  price,
  category,
  productId,
  variantId,
  onPress,
  addToCartButton = false,
  onPressAddToCart
}) => {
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
          <TouchableOpacity style={styles.heartIcon}>
            <HeartIcon color={theme.colors.gray[500]} />
          </TouchableOpacity>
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
          <Typography variant="textMd" style={styles.productPrice}>
            {price}
          </Typography>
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
  productPrice: {
    fontWeight: '600',
    color: theme.colors.primary[700],
  },
}); 