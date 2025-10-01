import * as React from 'react';
import Svg, { Rect, Defs, Pattern, Use } from 'react-native-svg';

interface PhonePayIconProps {
  width?: number;
  height?: number;
}

const PhonePayIcon: React.FC<PhonePayIconProps> = ({ 
  width = 24, 
  height = 24
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Rect width="24" height="24" fill="url(#pattern0_86_3084)" />
      <Defs>
        <Pattern id="pattern0_86_3084" patternContentUnits="objectBoundingBox" width="1" height="1">
          <Use href="#image0_86_3084" transform="scale(0.0078125)" />
        </Pattern>
      </Defs>
    </Svg>
  );
};

export default PhonePayIcon;

