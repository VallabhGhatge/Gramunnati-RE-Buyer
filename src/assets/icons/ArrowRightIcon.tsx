import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface ArrowRightIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const ArrowRightIcon: React.FC<ArrowRightIconProps> = ({ 
  color = '#181D27', 
  width = 24, 
  height = 24 
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path 
        d="M14.4326 18.8165C14.2426 18.8165 14.0526 18.7465 13.9026 18.5965C13.6126 18.3065 13.6126 17.8265 13.9026 17.5365L19.4426 11.9965L13.9026 6.45647C13.6126 6.16647 13.6126 5.68647 13.9026 5.39647C14.1926 5.10647 14.6726 5.10647 14.9626 5.39647L21.0326 11.4665C21.3226 11.7565 21.3226 12.2365 21.0326 12.5265L14.9626 18.5965C14.8126 18.7465 14.6226 18.8165 14.4326 18.8165Z" 
        fill={color}  
      />
      <Path 
        d="M20.3315 12.7454L3.50146 12.7454C3.09146 12.7454 2.75146 12.4054 2.75146 11.9954C2.75146 11.5854 3.09146 11.2454 3.50146 11.2454L20.3315 11.2454C20.7415 11.2454 21.0815 11.5854 21.0815 11.9954C21.0815 12.4054 20.7415 12.7454 20.3315 12.7454Z" 
        fill={color} 
      />
    </Svg>
  );
};

export default ArrowRightIcon;
