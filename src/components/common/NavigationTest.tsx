import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Typography from './Typography';
import theme from '../../theme';

const NavigationTest = () => {
  const navigation = useNavigation();

  const testNavigation = () => {
    console.log('Testing navigation...');
    // Test cart navigation
    navigation.navigate('Bag' as never);
  };

  const testWishlistNavigation = () => {
    console.log('Testing wishlist navigation...');
    // Test wishlist navigation
    navigation.navigate('Wishlist' as never);
  };

  return (
    <View style={styles.container}>
      <Typography variant="textLg" style={styles.title}>
        Navigation Test
      </Typography>
      <TouchableOpacity style={styles.button} onPress={testNavigation}>
        <Typography variant="textMd" style={styles.buttonText}>
          Test Cart Navigation
        </Typography>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={testWishlistNavigation}>
        <Typography variant="textMd" style={styles.buttonText}>
          Test Wishlist Navigation
        </Typography>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: theme.colors.gray[100],
    borderRadius: 8,
    margin: 10,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  button: {
    backgroundColor: theme.colors.primary[600],
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default NavigationTest;
