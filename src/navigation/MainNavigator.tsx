import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import OrdersScreen from '../screens/OrdersScreen';
import WeatherScreen from '../screens/WeatherScreen';
import BagScreen from '../screens/BagScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';
import CropTypeScreen from '../screens/auth/CropTypeScreen';
import { useGetOnboardingStatusQuery } from '../redux/apis/auth.api';
import HomeIcon from '../assets/icons/HomeIcon';
import OrderIcon from '../assets/icons/OrderIcon';
import BagIcon from '../assets/icons/BagIcon';
import ProfileIcon from '../assets/icons/ProfileIcon';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import LinearGradient from 'react-native-linear-gradient';
// If you haven't installed these, run: npm install react-native-vector-icons
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import Feather from 'react-native-vector-icons/Feather';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.tabBarContainer}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        // Always use string for label
        const label = typeof options.tabBarLabel === 'string'
          ? options.tabBarLabel
          : typeof options.title === 'string'
          ? options.title
          : route.name;

        const isFocused = state.index === index;

        // Center Weather tab
        if (route.name === 'Weather') {
          return (
            <View key={route.key} style={styles.centerTabWrapper}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                onPress={() => navigation.navigate(route.name)}
                style={styles.centerTabButton}
                activeOpacity={0.8}
              >
                <LinearGradient
                  style={styles.centerCircleBorder}
                  colors={['#B2D534', theme.colors.primary[700]]}
                  start={{ x: 0.8, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <LinearGradient
                    style={styles.centerCircle}
                    colors={[theme.colors.primary[600], "#708622"]}
                    start={{ x: 0.8, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Typography variant="displayXs" style={styles.centerTemp}>29°</Typography>
                  </LinearGradient>
                </LinearGradient>
                <Typography variant="textXs" style={[styles.tabLabel, isFocused && styles.focusedLabel, {bottom: 6, marginTop: 4, textDecorationLine: 'underline' }]}>Temp.Today</Typography>
              </TouchableOpacity>
            </View>
          );
        }

        // Icon selection (fallback to emoji if vector icons are missing)
        let icon;
        if (route.name === 'Home') {
          icon = <HomeIcon active={isFocused}/>;
        } else if (route.name === 'Orders') {
          icon = <OrderIcon active={isFocused}/>;
        } else if (route.name === 'Bag') {
          icon = <BagIcon active={isFocused}/>;
        } else if (route.name === 'Profile') {
          icon = <ProfileIcon active={isFocused}/>;
        }

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={() => navigation.navigate(route.name)}
            style={styles.tabButton}
            activeOpacity={0.8}
          >
            {icon}
            <Typography variant="textXs" style={[styles.tabLabel, isFocused && styles.focusedLabel]}>{label}</Typography>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ tabBarLabel: 'Orders' }} />
      <Tab.Screen name="Weather" component={WeatherScreen} options={{ tabBarLabel: 'Temp. Today' }} />
      <Tab.Screen name="Bag" component={BagScreen} options={{ tabBarLabel: 'Bag' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

function MainNavigator() {
  const { isGuest, isOnboardingComplete, } = useAuth();
  console.log("GUEST USER STATE:", { isGuest, isOnboardingComplete });
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isGuest && !isOnboardingComplete ? (
        <>
          <Stack.Screen name="ProfileSetupScreen" component={ProfileSetupScreen} />
          <Stack.Screen name="CropTypeScreen" component={CropTypeScreen} />
        </>
      ) : (
        <Stack.Screen name="MainTabs" component={TabNavigator} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    height: 80,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 10,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabLabel: {
    marginTop: 2,
    color: theme.colors.gray[500],
    fontWeight:500
  },
  focusedLabel: {
    color: '#183D1B',
    fontWeight: 'bold',
  },
  bagLabel: {
    color: '#183D1B',
    fontWeight: 'bold',
  },
  centerTabWrapper: {
    flex: 1,
    alignItems: 'center',
    marginTop: -60,
  },
  centerTabButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4B8F29', // fallback for linear-gradient
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  centerTemp: {
    color: '#fff',
    fontWeight: 'bold',
    left:3
  },
  centerCircleBorder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    bottom:12
  },
});

export default MainNavigator;
