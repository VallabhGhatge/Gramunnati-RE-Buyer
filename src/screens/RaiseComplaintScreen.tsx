import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import { useCreateComplaintMutation, useGetComplaintsQuery, useGetOrdersQuery } from '../redux/apis/auth.api';
import { COMPLAINT_CATEGORIES } from '../types/complaint.type';

const RaiseComplaintScreen = () => {
  const { t } = useTranslation();
  const [createComplaint, { isLoading }] = useCreateComplaintMutation();
  const { refetch: refetchComplaints } = useGetComplaintsQuery();
  
  // Fetch orders for selection
  const { data: ordersData, isLoading: isLoadingOrders } = useGetOrdersQuery({
    page: 1,
    limit: 100, // Fetch all orders for selection
  });

  const orders = ordersData?.r?.data?.data || [];
  
  const [formData, setFormData] = useState({
    ticketCategory: 'PAYOUT_NOT_RECEIVED',
    selectedOrder: null as any,
    orderId: '',
    paymentId: '',
    description: '',
  });

  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Categories that require order selection (using the actual values from COMPLAINT_CATEGORIES)
  const ORDER_RELATED_CATEGORIES = [
    'PRODUCT_ISSUE',
    'DELIVERY_ISSUE', 
    'PAYMENT_ISSUE',
    'ORDER_ISSUE'
  ];

  const shouldShowOrderSelection = useMemo(() => {
    return ORDER_RELATED_CATEGORIES.includes(formData.ticketCategory);
  }, [formData.ticketCategory]);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCategorySelect = (category: string) => {
    setFormData(prev => ({
      ...prev,
      ticketCategory: category,
      // Reset order selection when category changes
      selectedOrder: null,
      orderId: '',
      paymentId: ''
    }));
    setShowCategoryDropdown(false);
  };

  const handleOrderSelect = (orderValue: string) => {
    const selectedOrder = orders.find((order: any) => 
      `${order.orderId}` === orderValue
    );
    
    if (selectedOrder) {
      setFormData(prev => ({
        ...prev,
        selectedOrder,
        orderId: selectedOrder.orderId.toString(),
        paymentId: selectedOrder.payment?.paymentId?.toString() || ''
      }));
    }
  };

  const formatOrderOption = (order: any) => {
    const date = new Date(order.placedAt);
    const formattedDate = date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    
    const itemCount = order.items?.length || 0;
    const itemNames = order.items?.map((item: any) => item.itemName).join(', ') || '';
    const totalAmount = order.totalAmount || 0;
    
    return `${order.orderNumber} | ${formattedDate} | ${itemCount} item${itemCount !== 1 ? 's' : ''} | ₹${totalAmount.toLocaleString()}`;
  };

  const orderOptions = useMemo(() => {
    return orders.map((order: any) => ({
      label: formatOrderOption(order),
      value: order.orderId.toString()
    }));
  }, [orders]);

  const handleSubmit = async () => {
    try {
      // Validate form based on category
      if (!formData.ticketCategory || !formData.description) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      // Check if order selection is required for this category
      if (shouldShowOrderSelection && (!formData.orderId || !formData.paymentId)) {
        Alert.alert('Error', 'Please select an order');
        return;
      }

      const complaintData: any = {
        ticketCategory: formData.ticketCategory,
        description: formData.description,
        complaintType: []
      };

      // Only include orderId and paymentId for order-related categories
      if (shouldShowOrderSelection && formData.orderId && formData.paymentId) {
        complaintData.orderId = formData.orderId;
        complaintData.paymentId = formData.paymentId;
      }

      const result = await createComplaint(complaintData).unwrap();
      
      if (result.s.s) {
        // Refetch complaints list to show the new complaint
        await refetchComplaints();
        
        Alert.alert(
          'Success', 
          'Complaint raised successfully!',
          [
            {
              text: 'OK',
              onPress: () => NavigationService.goBack()
            }
          ]
        );
      } else {
        Alert.alert('Error', result.s.m || 'Failed to raise complaint');
      }
    } catch (error) {
      console.error('Error creating complaint:', error);
      Alert.alert('Error', 'Failed to raise complaint. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant='displayXs' style={styles.headerTitle} numberOfLines={2} ellipsizeMode="tail">
          {t('profile.raiseComplaint')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Ticket Category */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('Ticket Category')} <Typography style={styles.required}>*</Typography>
          </Typography>
          <Input
            type="select"
            value={formData.ticketCategory}
            onSelect={handleCategorySelect}
            placeholder={t('profile.selectTicketCategory')}
            options={COMPLAINT_CATEGORIES.map((category) => ({ label: category.label, value: category.value }))}
          />
        </View>

        {/* Order Selection - Only show for order-related categories */}
        {shouldShowOrderSelection && (
          <>
            <View style={styles.inputContainer}>
              <Typography variant="textSm" style={styles.label}>
                Select Order <Typography style={styles.required}>*</Typography>
              </Typography>
              {isLoadingOrders ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={theme.colors.primary[600]} />
                  <Typography variant="textSm" style={styles.loadingText}>
                    Loading orders...
                  </Typography>
                </View>
              ) : orders.length === 0 ? (
                <View style={styles.noOrdersContainer}>
                  <Typography variant="textSm" style={styles.noOrdersText}>
                    No orders found. Please place an order first.
                  </Typography>
                </View>
              ) : (
                <Input
                  type="select"
                  value={formData.orderId}
                  onSelect={handleOrderSelect}
                  placeholder="Select an order"
                  options={orderOptions}
                />
              )}
            </View>

            {/* Display Order ID and Payment ID (auto-populated, read-only) */}
            {formData.selectedOrder && (
              <View style={styles.autoFilledContainer}>
                <View style={styles.autoFilledRow}>
                  <Typography variant="textXs" style={styles.autoFilledLabel}>
                    Order ID:
                  </Typography>
                  <Typography variant="textSm" style={styles.autoFilledValue}>
                    {formData.orderId}
                  </Typography>
                </View>
                <View style={styles.autoFilledRow}>
                  <Typography variant="textXs" style={styles.autoFilledLabel}>
                    Payment ID:
                  </Typography>
                  <Typography variant="textSm" style={styles.autoFilledValue}>
                    {formData.paymentId}
                  </Typography>
                </View>
              </View>
            )}
          </>
        )}

        {/* Description */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.description')} <Typography style={styles.required}>*</Typography>
          </Typography>
          <Input
            value={formData.description}
            onChangeText={(value) => handleInputChange('description', value)}
            placeholder={t('profile.enterDescription')}
            style={styles.textArea}
          />
        </View>
      </ScrollView>

      {/* Continue Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity 
          style={[styles.continueButton, isLoading && styles.disabledButton]}
          onPress={handleSubmit}
          activeOpacity={0.8}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Typography variant="textLg" style={styles.continueButtonText}>
              {t('profile.continue')}
            </Typography>
          )}
        </TouchableOpacity>
      </View>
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
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    gap: 4,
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
    flex: 1,
    marginRight: 8,
  },
  headerSpacer: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 8,
  },
  required: {
    color: theme.colors.error[600],
    fontWeight: '600',
  },
  input: {
    
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  loadingText: {
    color: theme.colors.gray[600],
  },
  noOrdersContainer: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.warning[50],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.warning[200],
  },
  noOrdersText: {
    color: theme.colors.warning[700],
    textAlign: 'center',
  },
  autoFilledContainer: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    marginTop: -8,
    marginBottom:8
  },
  autoFilledRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  autoFilledLabel: {
    color: theme.colors.gray[500],
    fontWeight: '500',
    minWidth: 80,
  },
  autoFilledValue: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    flex: 1,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  dropdownText: {
    color: theme.colors.gray[800],
    flex: 1,
  },
  dropdownArrow: {
    color: theme.colors.gray[500],
    marginLeft: 8,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    zIndex: 1000,
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  dropdownItemText: {
    color: theme.colors.gray[800],
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  continueButton: {
    backgroundColor: theme.colors.primary[600],
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: theme.colors.gray[400],
  },
  continueButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default RaiseComplaintScreen;
