import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGetOrderDetailQuery, useCancelOrderMutation } from '../redux/apis/auth.api';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import BackIcon from '../assets/icons/BackIcon';
import LocationIcon from '../assets/icons/LocationIcon';
import { ArrowRightIcon } from 'lucide-nativewind';

const OrderDetailScreen = ({ route, navigation }: any) => {
  const { orderId } = route.params;
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();

  const {
    data: orderData,
    isLoading,
    isError,
    refetch,
  } = useGetOrderDetailQuery(orderId);

  const order = orderData?.r?.data;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const dayWithSuffix = day === 1 || day === 21 || day === 31 ? `${day}st` :
      day === 2 || day === 22 ? `${day}nd` :
        day === 3 || day === 23 ? `${day}rd` :
          `${day}th`;
    return `${dayWithSuffix} ${month}, ${year}`;
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const time = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const dayWithSuffix = day === 1 || day === 21 || day === 31 ? `${day}st` :
      day === 2 || day === 22 ? `${day}nd` :
        day === 3 || day === 23 ? `${day}rd` :
          `${day}th`;
    return `${dayWithSuffix} ${month}' ${year} | ${time}`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'placed':
        return theme.colors.primary[600];
      case 'shipped':
        return '#F59E0B';
      case 'delivered':
        return '#10B981';
      case 'canceled':
        return '#EF4444';
      default:
        return theme.colors.gray[500];
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PLACED':
        return 'Placed';
      case 'DISPATCHED':
        return 'Dispatched';
      case 'PICKED':
        return 'Picked';
      case 'DELIVERED':
        return 'Delivered';
      case 'CANCELLED':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const handleCancelOrder = async () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelOrder(orderId).unwrap();
              Alert.alert('Success', 'Order cancelled successfully', [
                {
                  text: 'OK',
                  onPress: () => {
                    refetch();
                  },
                },
              ]);
            } catch (error: any) {
              Alert.alert(
                'Error',
                error?.data?.s?.m || 'Failed to cancel order. Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  const renderStatusTimeline = () => {
    if (!order?.status?.history) {
      return null;
    }

    const statusHistory = order.status.history;
    const currentStatus = order.status.current;
    const isCancelled = currentStatus === 'CANCELLED';

    // Check if CANCELLED status exists in history
    const hasCancelledInHistory = statusHistory.some(item => item.status === 'CANCELLED');

    // Create a combined array for rendering
    const displayHistory = [...statusHistory];

    // If order is cancelled but not in history, add it
    if (isCancelled && !hasCancelledInHistory) {
      displayHistory.push({
        status: 'CANCELLED',
        updatedAt: null,
        completed: true,
      });
    }

    return (
      <View style={styles.timelineContainer}>
        {displayHistory.map((statusItem, index) => {
          const isActive = statusItem.completed;
          const isCurrent = currentStatus === statusItem.status;
          const isCancelledStatus = statusItem.status === 'CANCELLED';
          const isLastItem = index === displayHistory.length - 1;

          return (
            <View key={`${statusItem.status}-${index}`} style={styles.timelineItem}>
              <View style={styles.timelineContent}>
                {/* Timeline indicator container */}
                <View style={styles.timelineIndicatorContainer}>
                  <View style={[
                    styles.timelineCircle,
                    isActive && styles.timelineCircleActive,
                    isCurrent && styles.timelineCircleCurrent,
                    isCancelledStatus && styles.timelineCircleCancelled,
                  ]}>
                    {isActive && (
                      <View style={[
                        styles.timelineInnerCircle,
                        isCurrent && styles.timelineInnerCircleCurrent,
                        isCancelledStatus && styles.timelineInnerCircleCancelled,
                      ]} />
                    )}
                  </View>
                  {/* Connecting line */}
                  {!isLastItem && (
                    <View style={[
                      styles.timelineLine,
                      isActive && styles.timelineLineActive,
                    ]} />
                  )}
                </View>
                {/* Content container */}
                <View style={styles.timelineTextContainer}>
                  <Typography variant="textSm" style={[
                    styles.timelineStatus,
                    isActive && styles.timelineStatusActive,
                    isCancelledStatus && styles.timelineStatusCancelled,
                  ]}>
                    {getStatusLabel(statusItem.status)}
                  </Typography>
                  {statusItem.updatedAt && (
                    <Typography variant="textXs" style={styles.timelineDateTime}>
                      {formatDateTime(statusItem.updatedAt)}
                    </Typography>
                  )}
                  {isCurrent && !isCancelledStatus && order?.shippingDetails && (
                    <Typography variant="textXs" style={styles.timelineAddress}>
                      {`${order.shippingDetails.addressLine1}, ${order.shippingDetails.state}`}
                    </Typography>
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Typography variant="textLg">Loading order details...</Typography>
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Typography variant="textLg">Error loading order details</Typography>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <BackIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            My Orders
          </Typography>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIcon}>
            <HeartIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <WalletIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Product Information */}
        <View style={styles.section}>
          {order.items?.map((item, index) => (
            <View key={index} style={{ flex: 1, flexDirection: 'row', marginBottom: 12, borderBottomColor: theme.colors.gray[200], borderBottomWidth: 1 }}>
              {/* Left column (product + description) */}
              <View style={{ flex: 2, paddingRight: 8 }}>
                <Typography variant="textXl" style={styles.sectionTitle}>
                  {item?.name || 'Product'}
                </Typography>
                <Typography
                  variant="textXs"
                  style={styles.productDescription}
                  numberOfLines={2}
                >
                  {item?.description ||
                    'No description available for this product'}
                </Typography>
              </View>

              {/* Right column (image) */}
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Image
                  source={{ uri: item?.file }}
                  style={{ width: 80, height: 80, borderRadius: 8 }}
                  resizeMode="cover"
                />
              </View>
            </View>
          ))}

          {/* Order Details (common for all items) */}
          <View style={styles.productInfoContainer}>
            <View style={styles.productDetails}>
              <Typography variant="textSm" style={styles.orderSummary}>
                {order.totalQuantity || order.items?.reduce((acc, curr) => acc + (curr?.quantity || 0), 0)} Qty. |
                Order ID: {order.orderNumber || order.orderId} | {formatDate(order.placedDate)}
              </Typography>

              <Typography variant="textXl" style={styles.itemPrice}>
                ₹{order.items?.reduce((acc, curr) => acc + (curr?.itemTotalPrice || 0), 0)}
              </Typography>

              {/* <TouchableOpacity style={styles.reorderContainer}>
                <Typography variant="textSm" style={styles.reorderText}>
                  Reorder Products
                </Typography>
                <ArrowRightIcon color={theme.colors.primary[600]} />
              </TouchableOpacity> */}
            </View>
          </View>
        </View>

        {/* Order Status */}
        <View style={[styles.section, styles.orderStatusSection]}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            Order Status
          </Typography>
          {renderStatusTimeline()}
          {order?.status?.current === 'PLACED' && (
            <Button
              title={isCancelling ? "Cancelling..." : "Cancel Order"}
              variant="outline"
              style={styles.cancelButton}
              onPress={handleCancelOrder}
              disabled={isCancelling}
            />
          )}
        </View>

        {/* Shipping Details */}
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            Shipping Details
          </Typography>
          <View style={styles.shippingContainer}>
            <View style={styles.shippingIcon}>
              <LocationIcon width={20} height={20} color={theme.colors.gray[600]} />
            </View>
            <View style={styles.shippingDetails}>
              <Typography variant="textSm" style={styles.recipientName}>
                Home | {order.shippingDetails?.recipientName}
              </Typography>
              <Typography variant="textXs" style={styles.shippingAddress}>
                {order.shippingDetails?.addressLine1}
                {order.shippingDetails?.addressLine2 && `, ${order.shippingDetails.addressLine2}`}
                {order.shippingDetails?.city && `, ${order.shippingDetails.city}`}
                {order.shippingDetails?.state && `, ${order.shippingDetails.state}`}
                {order.shippingDetails?.postalCode && ` - ${order.shippingDetails.postalCode}`}
              </Typography>
              {order.shippingDetails?.phone && (
                <Typography variant="textXs" style={styles.phoneNumber}>
                  Phone no.- {order.shippingDetails.phone}
                </Typography>
              )}
            </View>
          </View>
        </View>

        {/* Price Details */}
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            Price Details
          </Typography>
          <View style={styles.priceDetailsContainer}>
            <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Selling cost
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                ₹{order.priceSummary?.subTotal || '-'}
              </Typography>
            </View>
            <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Amount Saved
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                ₹{order.priceSummary?.totalSavedAmount || '0'}
              </Typography>
            </View>
            {/* <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Vat Percent
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                {order.priceSummary?.vatPercent || '-'}%
              </Typography>
            </View> */}
            {/* <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Vat Amount
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                ₹{order.priceSummary?.vatAmount || '-'}
              </Typography>
            </View> */}
            {/* <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Platform-Fee Percent
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                {order.priceSummary?.platformFeePercent || '-'}%
              </Typography>
            </View> */}
            <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Platform-Fee
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                ₹{order.priceSummary?.platformFee || '-'}
              </Typography>
            </View>
            <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Handling Fee
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                ₹{order.priceSummary?.shippingFee || '-'}
              </Typography>
            </View>
            <View style={[styles.priceRow, styles.totalRow]}>
              <Typography variant="textMd" style={styles.totalLabel}>
                Total
              </Typography>
              <Typography variant="textMd" style={styles.totalValue}>
                ₹{order.priceSummary?.finalPayable || 0}
              </Typography>
            </View>
          </View>
        </View>

        {/* Payment Details */}
        {/* <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            Payment Details
          </Typography>
          <View style={styles.paymentContainer}>
            <Typography variant="textSm" style={styles.paymentMethod}>
              Paid by {order.paymentDetails?.paidBy}
              {order.paymentDetails?.paymentDate && ` on ${formatDate(order.paymentDetails.paymentDate)}`}
            </Typography>
            <Typography variant="textMd" style={styles.paymentAmount}>
              ₹{order.priceSummary?.finalPayable || 0}
            </Typography>
          </View>
        </View> */}
      </ScrollView>
    </SafeAreaView>
  );
};

export default OrderDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: theme.colors.gray[900],
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerIcon: {

  },
  content: {
    flex: 1,
  },
  section: {
    flex: 1,
    padding: 16,
    paddingTop: 22,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  orderStatusSection: {
    paddingBottom: 0,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
    color: theme.colors.gray[900],
  },
  productDescription: {
    color: theme.colors.gray[600],
    marginBottom: 16,
    lineHeight: 20,
    fontWeight: 400
  },
  productInfoContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  productImageContainer: {
    flex: 1, alignItems: 'flex-end',
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[200],
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productDetails: {
    flex: 1,
    gap: 8
  },
  orderSummary: {
    color: theme.colors.gray[600],
    fontWeight: 400
  },
  itemPrice: {
    fontWeight: '600',
  },
  reorderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  reorderText: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  timelineContainer: {
    marginBottom: 1,
    // backgroundColor:'red'
  },
  timelineItem: {
    marginBottom: 0,
    minHeight: 60,
  },
  timelineContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 10,
    minHeight: 20,
  },
  timelineIndicatorContainer: {
    width: 24,
    alignItems: 'flex-start',
    marginRight: 16,
    position: 'relative',
    paddingBottom: 2,
  },
  timelineCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: theme.colors.gray[300],
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    position: 'relative',
  },
  timelineCircleActive: {
    borderColor: theme.colors.primary[600],
    backgroundColor: '#fff',
  },
  timelineCircleCurrent: {
    borderColor: theme.colors.primary[600],
    backgroundColor: theme.colors.primary[600],
  },
  timelineCircleCancelled: {
    borderColor: '#EF4444',
    backgroundColor: '#EF4444',
  },
  timelineInnerCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.gray[300],
  },
  timelineInnerCircleCurrent: {
    backgroundColor: '#fff',
  },
  timelineInnerCircleCancelled: {
    backgroundColor: '#fff',
  },
  timelineTextContainer: {
    flex: 1,
    paddingTop: 2,
  },
  timelineStatus: {
    fontWeight: '600',
    fontSize: 14,
    color: theme.colors.gray[500],
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  timelineStatusActive: {
    color: theme.colors.primary[600],
    fontWeight: '700',
  },
  timelineStatusCancelled: {
    color: '#EF4444',
    fontWeight: '700',
  },
  timelineDateTime: {
    color: theme.colors.gray[500],
    marginBottom: 4,
    fontWeight: 400,
    fontSize: 12,
    lineHeight: 16,
  },
  timelineAddress: {
    color: theme.colors.gray[500],
    fontWeight: 400,
    fontSize: 12,
    lineHeight: 16,
  },
  timelineLine: {
    position: 'absolute',
    width: 2,
    top: 24,
    left: 11,
    height: 36,
    backgroundColor: theme.colors.gray[200],
    zIndex: 1,
  },
  timelineLineActive: {
    backgroundColor: theme.colors.primary[600],
  },
  cancelButton: {
    marginTop: 16,
    marginBottom: 0,
    alignSelf: 'flex-start',
    width: '100%',
  },
  shippingContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  shippingIcon: {
    width: 20,
    alignItems: 'center',
    marginTop: 2,
  },
  locationIcon: {
    fontSize: 16,
  },
  shippingDetails: {
    flex: 1,
    gap: 4,
  },
  recipientName: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  shippingAddress: {
    color: theme.colors.gray[500],
    lineHeight: 18,
    fontWeight: 400
  },
  phoneNumber: {
    color: theme.colors.gray[600],
  },
  priceDetailsContainer: {
    gap: 8,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    color: theme.colors.gray[500],
    fontWeight: 400
  },
  priceValue: {
    color: theme.colors.gray[900],
  },
  totalRow: {
    marginTop: 8,
  },
  totalLabel: {
    fontWeight: 'bold',
    color: theme.colors.gray[900],
  },
  totalValue: {
    fontWeight: 'bold',
    color: theme.colors.gray[900],
  },
  paymentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentMethod: {
    color: theme.colors.gray[600],
    fontWeight: 500
  },
  paymentAmount: {
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
