import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, ImageSourcePropType } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../../theme';
import Logo1 from '../../assets/icons/Logo1';
import Coconut from '../../assets/images/Coconut.png';
// import Apple from '../../assets/images/Apple';
import Typography from '../../components/ui/Typography';
import { useTranslation } from 'react-i18next';
import { useGetCropsQuery, useLazyGetOnboardingStatusQuery, useSaveCropsMutation } from '../../redux/apis/auth.api';
import Button from '../../components/ui/Button';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import { storage } from '../../hooks/useMMKVStorage';

const CropTypeScreen = () => {
    const { t } = useTranslation();
    const { data, isLoading } = useGetCropsQuery();
    const [saveCrops, { isLoading: isSaving }] = useSaveCropsMutation();
    const [selected, setSelected] = useState<number[]>([]);
    const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
    const [getOnboardingStatus] = useLazyGetOnboardingStatusQuery();

    const handleSelect = (id: number) => {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
        );
    };

    const handleContinue = async () => {
        try {
            const response = await saveCrops(selected).unwrap();
            const { data: onboardingData } = await getOnboardingStatus();
            // storage.set('isOnboardingComplete', true);
            // The navigation will happen automatically based on the isOnboardingComplete state
        } catch (error) {
            console.error('Error saving crops:', error);
        }
    };

    const handleSkip = async() => {
        const { data: onboardingData } = await getOnboardingStatus();
        // storage.set('isOnboardingComplete', true);
        // The navigation will happen automatically based on the isOnboardingComplete state
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <Logo1 height={100} width={60} />
                <Typography variant="displaySm" style={styles.title}>
                    {t('Select your crops')}
                </Typography>
                <Typography variant="textSm" style={styles.subtitle}>
                    {t('Help us understand  your farm better')}
                </Typography>
                {isLoading ? (
                    <ActivityIndicator size="large" color={theme.colors.primary[500]} style={{ marginTop: 32 }} />
                ) : (
                    <View style={styles.grid}>
                        {/* {data?.r.data.map((crop) => (
                            <View style={styles.card}>
                                <TouchableOpacity style={styles.cropButton}>
                                    <Image source={{ uri: Coconut }} style={styles.image} resizeMode="contain" />
                                </TouchableOpacity>
                                <Typography variant="textSm" style={styles.cropName}>{crop.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</Typography>
                            </View>
                        ))} */}
                        {data?.r.data.map((crop) => {
                            const isSelected = selected.includes(crop.id);
                            return (
                                <View key={crop.id} style={styles.card}>
                                    <TouchableOpacity
                                        style={[
                                            styles.cropButton,
                                            isSelected && styles.selectedCropButton
                                        ]}
                                        onPress={() => handleSelect(crop.id)}
                                        activeOpacity={0.7}
                                    >   
                                        <Image
                                            source={
                                                crop.image_url
                                                    ? { uri: crop.image_url }
                                                    : Coconut as ImageSourcePropType
                                            }
                                            style={styles.image}
                                            resizeMode="contain"
                                            onError={(e) => {
                                               
                                            }}
                                        />
                                    </TouchableOpacity>
                                    <Typography variant="textSm" style={styles.cropName}>
                                        {crop.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    </Typography>
                                </View>
                            );
                        })}
                    </View>
                )}
                <Button
                    variant='outline'
                    title={t('Skip')}
                    loading={isSaving}
                    onPress={handleSkip}
                />
                <Button
                    title={t('Continue to home')}
                    loading={isSaving}
                    onPress={handleContinue}
                    style={{ marginTop: 14 }}
                    disabled={!selected.length}
                />
            </ScrollView>
        </SafeAreaView>
    )
}

export default CropTypeScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.gray[50],
    },
    content: {
        flexGrow: 1,
        padding: 22,
        justifyContent: 'flex-start',
    },
    title: {
        color: theme.colors.gray[900],
        marginBottom: 4,
        fontWeight: 'bold',
    },
    bold: {
        fontWeight: 'bold',
    },
    subtitle: {
        color: theme.colors.gray[700],
        marginBottom: 8,
        fontWeight: '500',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 24,
    },
    card: {
        width: '30%',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18,
    },
    cropButton: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: theme.colors.gray[100],
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    selectedCropButton: {
        backgroundColor: theme.colors.secondary[600],
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    imageWrapper: {
        borderRadius: 50,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    cropName: {
        textAlign: 'center',
        fontSize: 14,
        color: theme.colors.gray[900],
        fontWeight: '500',
        textTransform: 'capitalize',
    },
})