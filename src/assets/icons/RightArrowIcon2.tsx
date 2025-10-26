import React from 'react';
import { Svg, Path } from 'react-native-svg';

interface RightArrowIcon2Props {
  width?: number;
  height?: number;
  color?: string;
}

const RightArrowIcon2: React.FC<RightArrowIcon2Props> = ({ 
  width = 16, 
  height = 16, 
  color = '#000' 
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 16 16" fill="none">
      <Path
        d="M6 4L10 8L6 12"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default RightArrowIcon2;
