import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import React from 'react'
import { useTranslation } from 'react-i18next';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Complaint } from '../types/complaint.type';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../theme';
import { NavigationService } from '../utils/NavigationService';
import BackIcon from '../assets/icons/BackIcon';
import Typography from '../components/ui/Typography';
import { Divider } from 'react-native-paper';
import { ScrollView } from 'react-native-gesture-handler';

type ComplaintDetailsRouteProp = RouteProp<{ ComplaintDetails: { complaint: Complaint } }, 'ComplaintDetails'>;
const ComplaintDetailsScreen = () => {
    const { t } = useTranslation();
    const route = useRoute<ComplaintDetailsRouteProp>();
    const complaint = route.params?.complaint;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return theme.colors.warning[500];
            case 'IN_PROGRESS':
                return theme.colors.primary[500];
            case 'RESOLVED':
                return theme.colors.success[500];
            case 'CLOSED':
                return theme.colors.gray[500];
            default:
                return theme.colors.gray[500];
        }
    };

    const getStatusBackgroundColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return theme.colors.warning[50];
            case 'IN_PROGRESS':
                return theme.colors.primary[50];
            case 'RESOLVED':
                return theme.colors.success[50];
            case 'CLOSED':
                return theme.colors.gray[50];
            default:
                return theme.colors.gray[50];
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (!complaint) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.row1}>
                    <TouchableOpacity onPress={() => NavigationService.goBack()}>
                        <BackIcon />
                    </TouchableOpacity>
                    <Typography variant="displayXs" style={styles.label}>
                        {t('profile.helpAndSupportTitle')}
                    </Typography>
                </View>
                <View style={styles.errorContainer}>
                    <Typography variant="textMd" style={styles.errorText}>
                        Complaint not found
                    </Typography>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.row1}>
                <TouchableOpacity onPress={() => NavigationService.goBack()}>
                    <BackIcon />
                </TouchableOpacity>
                <Typography variant="displayXs" style={styles.label}>
                    {t('profile.helpAndSupportTitle')}
                </Typography>
            </View>
            <Divider />

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Status Badge */}
                <View style={styles.statusSection}>
                    <View style={[styles.statusContainer, { backgroundColor: getStatusBackgroundColor(complaint.status) }]}>
                        <View style={[styles.statusDot, { backgroundColor: getStatusColor(complaint.status) }]} />
                        <Typography variant="textMd" style={[styles.statusText, { color: getStatusColor(complaint.status) }]}>
                            {complaint.status}
                        </Typography>
                    </View>
                </View>

                {/* Ticket Information */}
                <View style={styles.section}>
                    <Typography variant="textSm" style={styles.sectionTitle}>
                        {t('profile.ticketId')}
                    </Typography>
                    <Typography variant="textMd" style={styles.sectionValue}>
                        {complaint.ticketId}
                    </Typography>
                </View>

                <Divider style={styles.divider} />

                {/* Category */}
                <View style={styles.section}>
                    <Typography variant="textSm" style={styles.sectionTitle}>
                        {t('profile.ticketCategory')}
                    </Typography>
                    <Typography variant="textMd" style={styles.sectionValue}>
                        {complaint.ticketCategory}
                    </Typography>
                </View>

                <Divider style={styles.divider} />

                {/* Order ID */}
                {complaint.orderId && (
                    <>
                        <View style={styles.section}>
                            <Typography variant="textSm" style={styles.sectionTitle}>
                                {t('profile.orderId')}
                            </Typography>
                            <Typography variant="textMd" style={styles.sectionValue}>
                                {complaint.orderId}
                            </Typography>
                        </View>
                        <Divider style={styles.divider} />
                    </>
                )}

                {/* Payment ID */}
                {complaint.paymentId && (
                    <>
                        <View style={styles.section}>
                            <Typography variant="textSm" style={styles.sectionTitle}>
                                {t('profile.paymentId')}
                            </Typography>
                            <Typography variant="textMd" style={styles.sectionValue}>
                                {complaint.paymentId}
                            </Typography>
                        </View>
                        <Divider style={styles.divider} />
                    </>
                )}

                {/* Description */}
                <View style={styles.section}>
                    <Typography variant="textSm" style={styles.sectionTitle}>
                        {t('profile.description')}
                    </Typography>
                    <Typography variant="textMd" style={styles.descriptionValue}>
                        {complaint.description}
                    </Typography>
                </View>

                <Divider style={styles.divider} />

                {/* Date Raised */}
                <View style={styles.section}>
                    <Typography variant="textSm" style={styles.sectionTitle}>
                        Date Raised
                    </Typography>
                    <Typography variant="textMd" style={styles.sectionValue}>
                        {formatDate(complaint.dateRaised)}
                    </Typography>
                </View>

                {/* Internal Comments */}
                {complaint.internalComments && complaint.internalComments.length > 0 && (
                    <>
                        <Divider style={styles.divider} />
                        <View style={styles.section}>
                            <Typography variant="textSm" style={styles.sectionTitle}>
                                Comments
                            </Typography>
                            {complaint.internalComments.map((comment: any, index: number) => (
                                <View key={index} style={styles.commentItem}>
                                    <Typography variant="textMd" style={styles.commentText}>
                                        {comment.comment || comment}
                                    </Typography>
                                    {comment.createdAt && (
                                        <Typography variant="textXs" style={styles.commentDate}>
                                            {formatDate(comment.createdAt)}
                                        </Typography>
                                    )}
                                </View>
                            ))}
                        </View>
                    </>
                )}
            </ScrollView>

        </SafeAreaView>
    )
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    row1: {
        display: 'flex',
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
        padding: 16,
    },
    label: {fontWeight:'bold'},
    content: {
        flex: 1,
    },
    statusSection: {
        padding: 16,
        alignItems: 'flex-start',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
    },
    section: {
        padding: 16,
    },
    sectionTitle: {
        color: theme.colors.gray[500],
        marginBottom: 8,
        fontWeight: '500',
    },
    sectionValue: {
        color: theme.colors.gray[900],
        fontWeight: '600',
    },
    descriptionValue: {
        color: theme.colors.gray[900],
        fontWeight: '400',
        lineHeight: 22,
    },
    divider: {
        marginVertical: 0,
    },
    filesContainer: {
        marginTop: 8,
    },
    fileItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.gray[50],
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
    },
    fileIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: theme.colors.primary[50],
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    fileInfo: {
        flex: 1,
    },
    fileName: {
        color: theme.colors.gray[900],
        fontWeight: '600',
        marginBottom: 4,
    },
    fileDate: {
        color: theme.colors.gray[500],
    },
    viewFileText: {
        color: theme.colors.primary[600],
        fontWeight: '600',
    },
    commentItem: {
        backgroundColor: theme.colors.gray[50],
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
    },
    commentText: {
        color: theme.colors.gray[900],
        marginBottom: 4,
    },
    commentDate: {
        color: theme.colors.gray[500],
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        color: theme.colors.error[600],
        textAlign: 'center',
    },
});

export default ComplaintDetailsScreen