import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import theme from '../../theme';

interface BannerSkeletonProps {
  width?: number;
  height?: number;
  count?: number;
}

const BannerSkeleton: React.FC<BannerSkeletonProps> = ({ 
  width = 300, 
  height = 160,
  count = 3 
}) => {
  const animatedValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.skeleton,
            {
              width,
              height,
              opacity,
              marginRight: index < count - 1 ? 16 : 0,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingLeft: 14,
  },
  skeleton: {
    borderRadius: 16,
    backgroundColor: theme.colors.gray[200],
  },
});

export default BannerSkeleton;

