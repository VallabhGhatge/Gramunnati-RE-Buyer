import * as React from 'react';
import Svg, { Rect, Defs, Pattern, Use, Image } from 'react-native-svg';

interface GooglePayIconProps {
  width?: number;
  height?: number;
}

const GooglePayIcon: React.FC<GooglePayIconProps> = ({ 
  width = 24, 
  height = 22
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 25 22" fill="none">
      <Rect width="24.4758" height="21.2833" fill="url(#pattern0_86_2428)" />
      <Defs>
        <Pattern id="pattern0_86_2428" patternContentUnits="objectBoundingBox" width="1" height="1">
          <Use 
            href="#image0_86_2428" 
            transform="matrix(0.00198531 0 0 0.00228311 -0.00823904 0)"
          />
        </Pattern>
      </Defs>
    </Svg>
  );
};

export default GooglePayIcon;

