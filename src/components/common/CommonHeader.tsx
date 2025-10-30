import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import Typography from '../ui/Typography';
import theme from '../../theme';
import HeartIcon from '../../assets/icons/HeartIcon';
import BagIcon from '../../assets/icons/BagIcon';
import BackIcon from '../../assets/icons/BackIcon';

interface CommonHeaderProps {
  title?: string;
  showBackButton?: boolean;
  showWishlist?: boolean;
  showCart?: boolean;
  onBackPress?: () => void;
  onWishlistPress?: () => void;
  onCartPress?: () => void;
  rightComponent?: React.ReactNode;
  leftComponent?: React.ReactNode;
  isInWishlist?: boolean;
}

const CommonHeader: React.FC<CommonHeaderProps> = ({
  title,
  showBackButton = true,
  showWishlist = true,
  showCart = true,
  onBackPress,
  onWishlistPress,
  onCartPress,
  rightComponent,
  leftComponent,
  isInWishlist = false
}) => {
  const navigation = useNavigation();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  const handleWishlistPress = () => {
    if (onWishlistPress) {
      onWishlistPress();
    } else {
      navigation.navigate('Wishlist' as never);
    }
  };

  const handleCartPress = () => {
    if (onCartPress) {
      onCartPress();
    } else {
      navigation.navigate('Bag' as never);
    }
  };

  return (
    <View style={styles.header}>
      <View style={styles.leftSection}>
        {leftComponent}
        {showBackButton && (
          <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <BackIcon />
          </TouchableOpacity>
        )}
        {title && (
          <Typography variant="textLg" style={styles.title}>
            {title}
          </Typography>
        )}
      </View>

      <View style={styles.rightSection}>
        {rightComponent}
        {showWishlist && (
          <TouchableOpacity
            onPress={handleWishlistPress}
            style={styles.headerIcon}
          >
            <HeartIcon color={isInWishlist ? '#FF4444' : theme.colors.gray[500]} filled={isInWishlist} />
            {wishlistItems.length > 0 && (
              <View style={styles.badge}>
                <Typography variant="textXs" style={styles.badgeText}>
                  {wishlistItems.length}
                </Typography>
              </View>
            )}
          </TouchableOpacity>)}
        {showCart && (
          <TouchableOpacity
            onPress={handleCartPress}
            style={styles.headerIcon}
          >
            <BagIcon />
            {cartItems.length > 0 && (
              <View style={styles.badge}>
                <Typography variant="textXs" style={styles.badgeText}>
                  {cartItems.length}
                </Typography>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.gray[50],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  title: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    padding: 4,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: theme.colors.error[500],
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: 'white',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default CommonHeader;
