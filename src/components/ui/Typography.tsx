import React from 'react';
import { Text, TextProps, StyleSheet, TextStyle, Pressable, StyleProp } from 'react-native';
import theme from '../../theme';

type Variant = keyof typeof theme.typography.variants;
type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

type TypographyProps = TextProps & {
  variant?: Variant;
  fontFamily?: 'geist' | 'plusJakarta';
  weight?: FontWeight;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
  onPress?: () => void;
};

const Typography: React.FC<TypographyProps> = ({
  variant = 'textMd',
  fontFamily = 'geist',
  weight = 'regular',
  style,
  children,
  onPress,
  ...rest
}) => {
  const variantStyle = theme.typography.variants[variant] || {};
  
  // Map weight to font family name
  const getFontFamily = () => {
    if (fontFamily === 'plusJakarta') {
      switch (weight) {
        case 'bold': return theme.typography.fontFamily.plusJakartaBold;
        case 'semibold': return theme.typography.fontFamily.plusJakartaSemiBold;
        case 'medium': return theme.typography.fontFamily.plusJakartaMedium;
        default: return theme.typography.fontFamily.plusJakarta;
      }
    } else {
      switch (weight) {
        case 'bold': return theme.typography.fontFamily.geistBold;
        case 'semibold': return theme.typography.fontFamily.geistSemiBold;
        case 'medium': return theme.typography.fontFamily.geistMedium;
        default: return theme.typography.fontFamily.geist;
      }
    }
  };

  const family = getFontFamily();

  const textComponent = (
    <Text
      style={[
        {
          fontFamily: family,
          fontSize: variantStyle.fontSize,
          lineHeight: variantStyle.lineHeight,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress}>
        {textComponent}
      </Pressable>
    );
  }

  return textComponent;
};

export default Typography; 