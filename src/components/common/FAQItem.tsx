import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import Typography from '../ui/Typography';
import theme from '../../theme';
import RightArrowIcon2 from '../../assets/icons/RightArrowIcon2';

interface FAQItemProps {
  question: string;
  answer: string;
  onPress?: () => void;
}

const FAQItem: React.FC<FAQItemProps> = ({
  question,
  answer,
  onPress
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.questionContainer}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Typography variant="textMd" style={styles.question}>
          {question}
        </Typography>
        <RightArrowIcon2 width={16} height={16} color={theme.colors.gray[600]} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.gray[50],
    // borderRadius: 8,
    // marginBottom: 8,
    // borderWidth: 1,
    // borderColor: theme.colors.gray[200],
  },
  questionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  question: {
    flex: 1,
    color: theme.colors.gray[900],
    fontWeight: '500',
    marginRight: 12,
  },
});

export default FAQItem;
