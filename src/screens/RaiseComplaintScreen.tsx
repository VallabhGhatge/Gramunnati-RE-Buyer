import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import { useCreateComplaintMutation, useGetComplaintsQuery } from '../redux/apis/auth.api';
import { COMPLAINT_CATEGORIES } from '../types/complaint.type';

const RaiseComplaintScreen = () => {
  const { t } = useTranslation();
  const [createComplaint, { isLoading }] = useCreateComplaintMutation();
  const { refetch: refetchComplaints } = useGetComplaintsQuery();
  
  const [formData, setFormData] = useState({
    ticketCategory: 'Did not receive refund',
    orderId: 'O-20240428-0019',
    paymentId: 'PAY89091',
    description: 'Did not receive refund for recent order',
  });

  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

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
      ticketCategory: category
    }));
    setShowCategoryDropdown(false);
  };

  const handleSubmit = async () => {
    try {
      // Validate form
      if (!formData.ticketCategory || !formData.orderId || !formData.paymentId || !formData.description) {
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }

      const complaintData = {
        ticketCategory: formData.ticketCategory,
        orderId: formData.orderId,
        paymentId: formData.paymentId,
        description: formData.description,
        complaintType: []
      };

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
            {t('Ticket Category')}
          </Typography>
          <Input
            type="select"
            value={formData.ticketCategory}
            onSelect={(value) => handleInputChange('ticketCategory', value)}
            placeholder={t('profile.selectTicketCategory')}
            options={COMPLAINT_CATEGORIES.map((category) => ({ label: category.label, value: category.value }))}
          />
          
        </View>

        {/* Order ID */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.orderId')}
          </Typography>
          <Input
            value={formData.orderId}
            onChangeText={(value) => handleInputChange('orderId', value)}
            placeholder={t('profile.enterOrderId')}
            style={styles.input}
          />
        </View>

        {/* Payment ID */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.paymentId')}
          </Typography>
          <Input
            value={formData.paymentId}
            onChangeText={(value) => handleInputChange('paymentId', value)}
            placeholder={t('profile.enterPaymentId')}
            style={styles.input}
          />
        </View>

        {/* Description */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.description')}
          </Typography>
          <Input
            value={formData.description}
            onChangeText={(value) => handleInputChange('description', value)}
            placeholder={t('profile.enterDescription')}
            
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
  input: {
    
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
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
