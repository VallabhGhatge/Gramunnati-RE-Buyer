import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import OrdersScreen from '../screens/OrdersScreen';
import WeatherScreen from '../screens/WeatherScreen';
import BagScreen from '../screens/BagScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';
import CropTypeScreen from '../screens/auth/CropTypeScreen';
import CropCareScreen from '../screens/CropCareScreen';
import CropCareCropSelectionScreen from '../screens/CropCareCropSelectionScreen';
import CropCareStagesScreen from '../screens/CropCareStagesScreen';
import CropCareTasksScreen from '../screens/CropCareTasksScreen';
import CropProtectionScreen from '../screens/CropProtectionScreen';
import AgriAssistantScreen from '../screens/AgriAssistantScreen';
import FAQDetailScreen from '../screens/FAQDetailScreen';
import FertilizerCalculatorScreen from '../screens/FertilizerCalculatorScreen';
import FertilizerCalculatorCropSelectionScreen from '../screens/FertilizerCalculatorCropSelectionScreen';
import ProductListingsScreen from '../screens/ProductListingsScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import AddressSelectionScreen from '../screens/AddressSelectionScreen';
import NewAddressScreen from '../screens/NewAddressScreen';
import PaymentScreen from '../screens/PaymentScreen';
import OrderStatusScreen from '../screens/OrderStatusScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import WishlistScreen from '../screens/WishlistScreen';
import BasicDetailsScreen from '../screens/BasicDetailsScreen';
import DeliveryDetailsScreen from '../screens/DeliveryDetailsScreen';
import CropDetailsScreen from '../screens/CropDetailsScreen';
import LanguageSettingsScreen from '../screens/LanguageSettingsScreen';
import HelpAndSupportScreen from '../screens/HelpAndSupport';
import RaiseComplaintScreen from '../screens/RaiseComplaintScreen';
import FarmDetailsScreen from '../screens/FarmDetailsScreen';
import AddFarmDetailsScreen from '../screens/AddFarmDetailsScreen';
import { useGetOnboardingStatusQuery, useGetMeQuery } from '../redux/apis/auth.api';
import { useGetWeatherByCoordinatesQuery } from '../redux/apis/weather.api';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import HomeIcon from '../assets/icons/HomeIcon';
import OrderIcon from '../assets/icons/OrderIcon';
import BagIcon from '../assets/icons/BagIcon';
import ProfileIcon from '../assets/icons/ProfileIcon';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import LinearGradient from 'react-native-linear-gradient';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import ComplaintDetailsScreen from '../screens/ComplaintDetailsScreen';
// If you haven't installed these, run: npm install react-native-vector-icons
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import Feather from 'react-native-vector-icons/Feather';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { t } = useTranslation();
  const { currentLocation } = useSelector((state: RootState) => state.weather);
  
  const { data: weatherData } = useGetWeatherByCoordinatesQuery(currentLocation!, {
    skip: !currentLocation,
  });

  const handleTabPress = (routeName: string, routeKey: string) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: routeKey,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented) {
      // Navigate to the tab
      navigation.navigate(routeName as never);
    }
  };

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
                onPress={() => handleTabPress(route.name, route.key)}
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
                    <Typography variant="displayXs" style={styles.centerTemp}>
                      {weatherData?.current.temperature || '--'}°
                    </Typography>
                  </LinearGradient>
                </LinearGradient>
                <Typography variant="textXs" style={[styles.tabLabel, isFocused && styles.focusedLabel, {bottom: 6, marginTop: 4, textDecorationLine: 'underline' }]}>{t('tabs.tempToday')}</Typography>
              </TouchableOpacity>
            </View>
          );
        }

        // Icon selection (fallback to emoji if vector icons are missing)
        let icon;
        let translatedLabel = label;
        
        if (route.name === 'Home') {
          icon = <HomeIcon active={isFocused}/>;
          translatedLabel = t('tabs.home');
        } else if (route.name === 'Orders') {
          icon = <OrderIcon active={isFocused}/>;
          translatedLabel = t('tabs.orders');
        } else if (route.name === 'Bag') {
          icon = <BagIcon active={isFocused}/>;
          translatedLabel = t('tabs.bag');
        } else if (route.name === 'Profile') {
          icon = <ProfileIcon active={isFocused}/>;
          translatedLabel = t('tabs.profile');
        }

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={() => handleTabPress(route.name, route.key)}
            style={styles.tabButton}
            activeOpacity={0.8}
          >
            {icon}
            <Typography variant="textXs" style={[styles.tabLabel, isFocused && styles.focusedLabel]}>{translatedLabel}</Typography>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="CropCareCropSelection" component={CropCareCropSelectionScreen} />
      <Stack.Screen name="CropCareStages" component={CropCareStagesScreen} />
      <Stack.Screen name="CropCareTasks" component={CropCareTasksScreen} />
      <Stack.Screen name="CropProtection" component={CropProtectionScreen} />
      <Stack.Screen name="AgriAssistant" component={AgriAssistantScreen} />
      <Stack.Screen name="FAQDetail" component={FAQDetailScreen} />
      <Stack.Screen name="FertilizerCalculatorCropSelection" component={FertilizerCalculatorCropSelectionScreen} />
      <Stack.Screen name="FertilizerCalculator" component={FertilizerCalculatorScreen} />
      <Stack.Screen name="ProductListings" component={ProductListingsScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Wishlist" component={WishlistScreen} />
    </Stack.Navigator>
  );
}

function OrdersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OrdersMain" component={OrdersScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
    </Stack.Navigator>
  );
}

function BagStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BagMain" component={BagScreen} />
      <Stack.Screen name="AddressSelectionScreen" component={AddressSelectionScreen} />
      <Stack.Screen name="NewAddressScreen" component={NewAddressScreen} />
      <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
      <Stack.Screen name="OrderStatusScreen" component={OrderStatusScreen} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
      <Stack.Screen name="BasicDetails" component={BasicDetailsScreen} />
      <Stack.Screen name="DeliveryDetails" component={DeliveryDetailsScreen} />
      <Stack.Screen name="AddressSelectionScreen" component={AddressSelectionScreen} />
      <Stack.Screen name="NewAddressScreen" component={NewAddressScreen} />
      <Stack.Screen name="CropDetails" component={CropDetailsScreen} />
      <Stack.Screen name="LanguageScreen" component={LanguageSettingsScreen} />
      <Stack.Screen name="HelpAndSupport" component={HelpAndSupportScreen} />
      <Stack.Screen name="RaiseComplaint" component={RaiseComplaintScreen} />
      <Stack.Screen name="ComplaintDetails" component={ComplaintDetailsScreen} />
      <Stack.Screen name="FarmDetails" component={FarmDetailsScreen} />
      <Stack.Screen name="AddFarmDetails" component={AddFarmDetailsScreen} />
    </Stack.Navigator>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => {
        const routeName = getFocusedRouteNameFromRoute(props.state.routes[props.state.index]) ?? "";
        // Hide for ProductDetail, OrderDetail and checkout screens
        if (routeName === "ProductDetail" ||
          routeName === "OrderDetail" ||
          routeName === "AddressSelectionScreen" ||
          routeName === "NewAddressScreen" ||
          routeName === "PaymentScreen" ||
          routeName === "OrderStatusScreen" ||
          routeName === "FertilizerCalculatorCropSelection" ||
          routeName === "FertilizerCalculator" ||
          routeName === "HelpAndSupport" ||
          routeName === "ComplaintDetails" ||
          routeName === "BagMain"){
          return null;
        }
        return <CustomTabBar {...props} />;
      }}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeStack} options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'HomeMain';

          if (routeName === 'ProductDetail') {
            return {
              tabBarStyle: { display: 'none' }, // hide on ProductDetail
            };
          }

          return {};
        }} />
      <Tab.Screen name="Orders" component={OrdersStack} options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'OrdersMain';

          if (routeName === 'OrderDetail') {
            return {
              tabBarStyle: { display: 'none' }, // hide on OrderDetail
            };
          }

          return {};
        }} />
      <Tab.Screen name="Weather" component={WeatherScreen} options={{}} />
      <Tab.Screen name="Bag" component={BagStack} options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'BagMain';

          if (routeName === 'AddressSelectionScreen' || 
              routeName === 'NewAddressScreen' || 
              routeName === 'PaymentScreen' ||
              routeName === 'OrderStatusScreen') {
            return {
              tabBarStyle: { display: 'none' }, // hide on checkout screens
            };
          }

          return {};
        }} />
      <Tab.Screen name="Profile" component={ProfileStack} options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'ProfileMain';

          if (routeName === 'BasicDetails' || 
              routeName === 'DeliveryDetails' || 
              routeName === 'AddressSelectionScreen' ||
              routeName === 'NewAddressScreen' ||
              routeName === 'CropDetails' ||
              routeName === 'LanguageScreen' ||
              routeName === 'HelpAndSupport' ||
              routeName === 'RaiseComplaint'){
            return {
              tabBarStyle: { display: 'none' }, // hide on profile sub-screens
            };
          }

          return {};
        }} />
    </Tab.Navigator>
  );
}

function MainNavigator() {
  const { isGuest, isOnboardingComplete, setOnboardingComplete } = useAuth();
  const [hasCheckedOnboarding, setHasCheckedOnboarding] = React.useState(false);
  
  console.log("GUEST USER STATE:", { isGuest, isOnboardingComplete });
  
  // Fetch user data immediately when MainNavigator mounts (user is authenticated)
  // We fetch for both guest and non-guest to ensure data is always fresh
  const { data: userData, isLoading: isLoadingUserData, isSuccess, refetch: refetchUserData } = useGetMeQuery(undefined, {
    skip: isGuest, // Skip if user is a guest
    refetchOnMountOrArgChange: true, // Always refetch when component mounts or args change
  });

  console.log("USER DATA FETCH STATUS:", { 
    isLoadingUserData, 
    hasUserData: !!userData,
    isGuest,
    isSuccess,
    basicDetails: userData?.r?.data?.basicDetails
  });

  // Auto-set onboarding status based on user data
  React.useEffect(() => {
    if (!isGuest && isSuccess && userData?.r?.data && !hasCheckedOnboarding) {
      const basicDetails = userData.r.data.basicDetails;
      
      // User is onboarded if they have firstName (indicating profile completion)
      const isUserOnboarded = basicDetails?.firstName !== null && basicDetails?.firstName !== undefined;
      
      console.log("🔍 Checking onboarding status:", {
        hasFirstName: !!basicDetails?.firstName,
        firstName: basicDetails?.firstName,
        isOnboarded: isUserOnboarded
      });
      
      if (isUserOnboarded) {
        console.log("✅ User is onboarded, setting onboarding complete");
        setOnboardingComplete(true);
      } else {
        console.log("❌ User is not onboarded, profile setup required");
        setOnboardingComplete(false);
      }
      
      setHasCheckedOnboarding(true);
    }
  }, [isGuest, isSuccess, userData, hasCheckedOnboarding, setOnboardingComplete]);

  // Show loading while checking user data for non-guest users
  if (!isGuest && isLoadingUserData && !hasCheckedOnboarding) {
    return null; // Or a loading screen
  }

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
