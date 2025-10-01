import * as React from 'react';
import Svg, { Rect, Defs, Pattern, Use } from 'react-native-svg';

interface PaytmIconProps {
  width?: number;
  height?: number;
}

const PaytmIcon: React.FC<PaytmIconProps> = ({ 
  width = 24, 
  height = 24
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Rect width="24" height="24" rx="4" fill="url(#pattern0_86_2445)" />
      <Defs>
        <Pattern id="pattern0_86_2445" patternContentUnits="objectBoundingBox" width="1" height="1">
          <Use href="#image0_86_2445" transform="scale(0.00195312)" />
        </Pattern>
      </Defs>
    </Svg>
  );
};

export default PaytmIcon;

