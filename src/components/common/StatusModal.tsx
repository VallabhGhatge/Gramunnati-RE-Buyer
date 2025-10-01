import React from 'react';
import { Modal, View, StyleSheet, TouchableOpacity } from 'react-native';
import Typography from '../ui/Typography';
import theme from '../../theme';
import SuccessBadgeIcon from '../../assets/icons/SuccessBadgeIcon';
import ErrorBadgeIcon from '../../assets/icons/ErrorBadgeIcon';
import AlertCircleIcon from '../../assets/icons/AlertCircleIcon';
import Button from '../ui/Button';

type StatusVariant = 'success' | 'warning' | 'error';

interface StatusModalProps {
  visible: boolean;
  variant: StatusVariant;
  title: string;
  description?: string;
  primaryText?: string;
  onPrimary?: () => void;
  onClose?: () => void;
}

const variantToStyles = (variant: StatusVariant) => {
  switch (variant) {
    case 'success':
      return {
        ringBg: theme.colors.success[50],
        ringBorder: theme.colors.success[200],
        iconColor: theme.colors.success[600],
        buttonBg: theme.colors.primary[900],
        buttonText: 'white',
      };
    case 'warning':
      return {
        ringBg: theme.colors.warning[50],
        ringBorder: theme.colors.warning[200],
        iconColor: theme.colors.warning[600],
        buttonBg: theme.colors.warning[700],
        buttonText: 'white',
      };
    case 'error':
    default:
      return {
        ringBg: theme.colors.error[50],
        ringBorder: theme.colors.error[200],
        iconColor: theme.colors.error[600],
        buttonBg: theme.colors.error[700],
        buttonText: 'white',
      };
  }
};

const StatusModal: React.FC<StatusModalProps> = ({
  visible,
  variant,
  title,
  description,
  primaryText = 'Okay',
  onPrimary,
  onClose,
}) => {
  const stylesForVariant = variantToStyles(variant);

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {variant === 'success' ? (
            <SuccessBadgeIcon />
          ) : variant === 'error' ? (
            <ErrorBadgeIcon />
          ) : (
            <View style={[styles.ring, { backgroundColor: stylesForVariant.ringBg, borderColor: stylesForVariant.ringBorder }]}> 
              <AlertCircleIcon color={stylesForVariant.iconColor} />
            </View>
          )}

          <Typography variant="textLg" style={styles.title}>{title}</Typography>
          {description ? (
            <Typography variant="textSm" style={styles.description}>{description}</Typography>
          ) : null}

          <Button
            title={primaryText}
            variant='primary'
            style={[styles.primaryBtn]}
            onPress={onPrimary || onClose}
          >
            {/* <Typography variant="textMd" style={[styles.primaryText, { color: stylesForVariant.buttonText }]}>
              {primaryText}
            </Typography> */}
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    alignItems: 'flex-start',
  },
  ring: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginBottom: 16,
  },
  title: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    color: theme.colors.gray[600],
    textAlign: 'center',
    marginBottom: 16,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    fontWeight: '600',
  },
});

export default StatusModal;


