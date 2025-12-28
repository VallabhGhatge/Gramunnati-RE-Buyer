import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGetOrderDetailQuery } from '../redux/apis/auth.api';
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

  const {
    data: orderData,
    isLoading,
    isError,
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
    switch (status.toLowerCase()) {
      case 'placed':
        return 'Packing';
      case 'shipped':
        return 'In Transit';
      case 'delivered':
        return 'Delivered';
      case 'canceled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const renderStatusTimeline = () => {
    const statuses = ['PACKING', 'PICKED', 'IN_TRANSIT', 'DELIVERED'];
    const currentStatusIndex = statuses.findIndex(status =>
      order?.orderStatusHistory?.[0]?.status === status
    );

    return (
      <View style={styles.timelineContainer}>
        {statuses.map((status, index) => {
          const isActive = index <= (currentStatusIndex >= 0 ? currentStatusIndex : 0);
          const isCurrent = index === (currentStatusIndex >= 0 ? currentStatusIndex : 0);

          return (
            <View key={status} style={styles.timelineItem}>
              <View style={styles.timelineContent}>
                <View style={[
                  styles.timelineCircle,
                  isActive && styles.timelineCircleActive,
                  isCurrent && styles.timelineCircleCurrent,
                ]}>
                  {isActive && (
                    <View style={[
                      styles.timelineInnerCircle,
                      isCurrent && styles.timelineInnerCircleCurrent,
                    ]} />
                  )}
                </View>
                <View style={styles.timelineTextContainer}>
                  <Typography variant="textSm" style={[
                    styles.timelineStatus,
                    isActive && styles.timelineStatusActive,
                  ]}>
                    {getStatusLabel(status)}
                  </Typography>
                  <Typography variant="textXs" style={styles.timelineDateTime}>
                    {isCurrent ? formatDateTime(order?.placedDate || '') : formatDateTime(order?.placedDate || '')}
                  </Typography>
                  <Typography variant="textXs" style={styles.timelineAddress}>
                    {isCurrent ? `${order?.shippingDetails?.addressLine1}, ${order?.shippingDetails?.state}` :
                      `${order?.shippingDetails?.addressLine1}, ${order?.shippingDetails?.state}`}
                  </Typography>
                </View>
              </View>
              {index < statuses.length - 1 && (
                <View style={[
                  styles.timelineLine,
                  isActive && styles.timelineLineActive,
                ]} />
              )}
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
                {order.items?.reduce((acc, curr) => acc + (curr?.quantity || 0), 0)} Qty. |
                Order ID: {order.orderId} | {formatDate(order.placedDate)}
              </Typography>

              <Typography variant="textXl" style={styles.itemPrice}>
                ₹{order.items?.reduce((acc, curr) => acc + (curr?.itemTotalPrice || 0), 0)}
              </Typography>

              <TouchableOpacity style={styles.reorderContainer}>
                <Typography variant="textSm" style={styles.reorderText}>
                  Reorder Products
                </Typography>
                <ArrowRightIcon color={theme.colors.primary[600]} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Order Status */}
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            Order Status
          </Typography>
          {renderStatusTimeline()}
          {/* <Button
            title="Cancel Order"
            variant="outline"
            style={styles.cancelButton}
            onPress={() => { }}
          /> */}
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
            <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Vat Percent
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                {order.priceSummary?.vatPercent || '-'}%
              </Typography>
            </View>
            <View style={styles.priceRow}>
              <Typography variant="textMd" style={styles.priceLabel}>
                Platform-Fee Percent
              </Typography>
              <Typography variant="textMd" style={styles.priceValue}>
                {order.priceSummary?.platformFeePercent || '-'}%
              </Typography>
            </View>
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
                Shipping Fee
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
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            Payment Details
          </Typography>
          <View style={styles.paymentContainer}>
            <Typography variant="textSm" style={styles.paymentMethod}>
              Paid by {order.paymentDetails?.paidBy} on {formatDate(order.paymentDetails?.paymentDate || '')}
            </Typography>
            <Typography variant="textMd" style={styles.paymentAmount}>
              ₹{order.priceSummary?.finalPayable || 0}
            </Typography>
          </View>
        </View>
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
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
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
  },
  timelineItem: {
    marginBottom: 0,
  },
  timelineContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  timelineCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  timelineCircleActive: {
    borderColor: theme.colors.primary[600],
  },
  timelineCircleCurrent: {
    backgroundColor: theme.colors.primary[600],
  },
  timelineInnerCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.gray[300],
  },
  timelineInnerCircleCurrent: {
    backgroundColor: '#fff',
  },
  timelineTextContainer: {
    flex: 1,
  },
  timelineStatus: {
    fontWeight: '800',
    color: theme.colors.gray[700],
    marginBottom: 2,
  },
  timelineStatusActive: {
    color: theme.colors.primary[600],
  },
  timelineDateTime: {
    color: theme.colors.gray[400],
    marginBottom: 2,
    fontWeight: 400
  },
  timelineAddress: {
    color: theme.colors.gray[400],
    fontWeight: 400
  },
  timelineLine: {
    width: 2,
    height: 60,
    backgroundColor: theme.colors.gray[200],
    marginLeft: 9,
    marginTop: -36,
  },
  timelineLineActive: {
    backgroundColor: theme.colors.primary[600],
  },
  cancelButton: {
    marginTop: 16,
    alignSelf: 'flex-start',
    width: '100%'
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
