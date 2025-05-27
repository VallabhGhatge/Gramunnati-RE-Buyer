import React from 'react';
import { Text, TextProps, StyleSheet, TextStyle } from 'react-native';
import theme from '../../theme';

type Variant = keyof typeof theme.typography.variants;

type TypographyProps = TextProps & {
  variant?: Variant;
  fontFamily?: keyof typeof theme.typography.fontFamily;
  style?: TextStyle | any;
  children: React.ReactNode;
};

const allowedFontWeights = [
  'normal', 'bold', '100', '200', '300', '400', '500', '600', '700', '800', '900',
  100, 200, 300, 400, 500, 600, 700, 800, 900
];

const Typography: React.FC<TypographyProps> = ({
  variant = 'textMd',
  fontFamily = 'geist',
  style,
  children,
  ...rest
}) => {
  const variantStyle = theme.typography.variants[variant] || {};
  const family = theme.typography.fontFamily[fontFamily] || theme.typography.fontFamily.geist;
  let fontWeight: TextStyle['fontWeight'] = 'normal';
  if (
    typeof variantStyle.fontWeight === 'string' &&
    allowedFontWeights.includes(variantStyle.fontWeight)
  ) {
    fontWeight = variantStyle.fontWeight as TextStyle['fontWeight'];
  } else if (
    typeof variantStyle.fontWeight === 'string' &&
    !isNaN(Number(variantStyle.fontWeight)) &&
    allowedFontWeights.includes(String(variantStyle.fontWeight))
  ) {
    fontWeight = String(variantStyle.fontWeight) as TextStyle['fontWeight'];
  }

  return (
    <Text
      style={[
        {
          fontFamily: family,
          fontSize: variantStyle.fontSize,
          lineHeight: variantStyle.lineHeight,
          fontWeight,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};

export default Typography; 