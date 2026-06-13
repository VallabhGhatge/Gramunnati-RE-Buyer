import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Image ,Alert} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useGetMe } from '../hooks/useGetMe';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import LogoutIcon from '../assets/icons/LogoutIcon';
import BackIcon from '../assets/icons/BackIcon';
import RightArrowIcon2 from '../assets/icons/RightArrowIcon2';
import PersonCardIcon from '../assets/icons/PersonCardIcon';
import LocationCardIcon from '../assets/icons/LocationCardIcon';
import LeafIcon from '../assets/icons/LeafIcon';
import TreeIcon from '../assets/icons/TreeIcon';
import NotificationIcon from '../assets/icons/NotificationIcon';
import LanguageIcon from '../assets/icons/LanguageIcon';
import HelpSupportIcon from '../assets/icons/HelpSupportIcon';
import ReferEarnIcon from '../assets/icons/ReferEarnIcon';
import TermsPolicyIcon from '../assets/icons/TermsPolicyIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import HeartIcon from '../assets/icons/HeartIcon';
import { NavigationService } from '../utils/NavigationService';
import CommonHeader from '../components/common/CommonHeader';
import { Trash2 } from 'lucide-react-native';
// Icons for profile sections
const BasicDetailsIcon = () => <PersonCardIcon width={20} height={20} />;
const DeliveryDetailsIcon = () => <LocationCardIcon width={20} height={20} />;
const FarmDetailsIcon = () => <LeafIcon width={20} height={20} />;
const CropDetailsIcon = () => <TreeIcon width={20} height={20} />;
const NotificationsIcon = () => <NotificationIcon width={20} height={20} />;
const LanguageIconComponent = () => <LanguageIcon width={20} height={20} />;
const HelpSupportIconComponent = () => <HelpSupportIcon width={20} height={20} />;
const ShareEarnIcon = () => <ReferEarnIcon width={20} height={20} />;
const TermsIcon = () => <TermsPolicyIcon width={20} height={20} />;

const ProfileScreen = () => {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { userData } = useGetMe();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleBasicDetails = () => {
    NavigationService.navigate('BasicDetails');
  };

  const handleDeliveryDetails = () => {
    NavigationService.navigate('DeliveryDetails');
  };

  const handleFarmDetails = () => {
    NavigationService.navigate('FarmDetails');
  };

  const handleCropDetails = () => {
    NavigationService.navigate('CropDetails', { 
      cropDetails: userData?.cropDetails || [] 
    });
  };

  const handleLanguageChange = () => {
    NavigationService.navigate('LanguageScreen');
  };

  const handleHelpSupport = () => {
    NavigationService.navigate('HelpAndSupport');
  };

  const handleShareEarn = () => {
    console.log('Navigate to Share and Earn');
  };

  const handleTermsPolicies = () => {
    console.log('Navigate to Terms and Policies');
  };


  const handleDeleteAccount = () => {
  Alert.alert(
    'Delete Account',
    'Your request of account deletion is passed to admin',
    [
      {
        text: 'OK',
        onPress: () => {
          logout(); // same logout functionality
        },
      },
    ]
  );
};
  const ProfileSectionItem: React.FC<{
    icon: React.ComponentType<any>;
    title: string;
    onPress: () => void;
    showArrow?: boolean;
    showToggle?: boolean;
    toggleValue?: boolean;
    onToggleChange?: (value: boolean) => void;
    textColor?: string;
  }> = ({ 
    icon: Icon, 
    title, 
    onPress, 
    showArrow = true, 
    showToggle = false,
    toggleValue = false,
    onToggleChange = () => {},
    textColor = theme.colors.gray[800]
  }) => (
    <TouchableOpacity 
      style={styles.sectionItem} 
      onPress={onPress}
      activeOpacity={0.7}
      disabled={showToggle}
    >
      <View style={styles.sectionItemLeft}>
        <Icon />
        <Typography variant="textMd" style={[styles.sectionItemText, { color: textColor }]}>
          {title}
        </Typography>
      </View>
      <View style={styles.sectionItemRight}>
        {showToggle ? (
          <Switch
            value={toggleValue}
            onValueChange={onToggleChange}
            trackColor={{ false: theme.colors.gray[200], true: theme.colors.primary[600] }}
            thumbColor={toggleValue ? '#fff' : theme.colors.gray[300]}
          />
        ) : showArrow ? (
          <RightArrowIcon2 color={theme.colors.gray[400]} width={16} height={16} />
        ) : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{display:'flex', flexDirection:'row', alignItems:'center', gap:12}}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <BackIcon color={theme.colors.gray[800]} size={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('profile.myProfile')}
          </Typography>
        </View>
        
        <View style={styles.headerRight}>
          <HeartIcon color={theme.colors.gray[600]} size={24} />
          <WalletIcon color={theme.colors.gray[600]} width={24} height={24} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* User Profile Card */}
        <View style={styles.profileCard}>
          <Image 
            source={{ uri: 'https://via.placeholder.com/80x80/4B8F29/FFFFFF?text=VP' }} 
            style={styles.profileImage}
          />
          <View style={styles.profileInfo}>
            <Typography variant="textLg" style={styles.userName}>
              {userData?.basicDetails?.firstName} {userData?.basicDetails?.lastName}
            </Typography>
            <Typography variant="textSm" style={styles.userEmail}>
              {userData?.basicDetails?.email}
            </Typography>
          </View>
        </View>

        {/* Account Details Section */}
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            {t('profile.accountDetails')}
          </Typography>
          
          <ProfileSectionItem
            icon={BasicDetailsIcon}
            title={t('profile.basicDetails')}
            onPress={handleBasicDetails}
          />
          
          <ProfileSectionItem
            icon={DeliveryDetailsIcon}
            title={t('profile.deliveryDetails')}
            onPress={handleDeliveryDetails}
          />
          
          <ProfileSectionItem
            icon={FarmDetailsIcon}
            title={t('profile.farmDetails')}
            onPress={handleFarmDetails}
          />
          
          <ProfileSectionItem
            icon={CropDetailsIcon}
            title={t('profile.cropDetails')}
            onPress={handleCropDetails}
          />
        </View>

        {/* App Settings Section */}
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            {t('profile.appSettings')}
          </Typography>
          
          <ProfileSectionItem
            icon={NotificationsIcon}
            title={t('profile.notifications')}
            onPress={() => {}}
            showArrow={false}
            showToggle={true}
            toggleValue={notificationsEnabled}
            onToggleChange={setNotificationsEnabled}
          />
          
          <ProfileSectionItem
            icon={LanguageIconComponent}
            title={t('profile.changeAppLanguage')}
            onPress={handleLanguageChange}
          />
          
          <ProfileSectionItem
            icon={HelpSupportIconComponent}
            title={t('profile.helpAndSupportTitle')}
            onPress={handleHelpSupport}
          />
          
          <ProfileSectionItem
            icon={ShareEarnIcon}
            title={t('profile.shareAndEarn')}
            onPress={handleShareEarn}
          />
          
          <ProfileSectionItem
            icon={TermsIcon}
            title={t('profile.termsAndPolicies')}
            onPress={handleTermsPolicies}
          />
        </View>

<ProfileSectionItem
  icon={() => (
    <Trash2 size={20} color={theme.colors.error[600]} />
  )}
  title={'Delete Account'}
  onPress={handleDeleteAccount}
  showArrow={false}
  textColor={theme.colors.error[600]}
/>
        {/* Log Out Section */}
        <View style={styles.logoutSection}>
          <ProfileSectionItem
            icon={() => <LogoutIcon color={theme.colors.error[600]} size={20} />}
            title={t('profile.logOut')}
            onPress={logout}
            showArrow={false}
            textColor={theme.colors.error[600]}
          />
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: theme.colors.gray[800],
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.gray[100],
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    marginBottom: 8,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
    backgroundColor:theme.colors.gray[200],
    borderWidth:2,
    borderColor:theme.colors.gray[300]
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    color: theme.colors.gray[800],
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userEmail: {
    color: theme.colors.gray[500],
    fontWeight:'400'
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    color: theme.colors.gray[900],
    marginBottom: 12,
  },
  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 0,
  },
  sectionItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionItemRight: {
    alignItems: 'center',
  },
  sectionItemText: {
    fontWeight: '500',
  },
  logoutSection: {
    marginTop: 24,
    marginBottom: 40,
  },
});

export default ProfileScreen; 