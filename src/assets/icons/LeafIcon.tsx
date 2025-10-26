import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface LeafIconProps {
  width?: number;
  height?: number;
  strokeColor?: string;
  accentColor?: string;
}

const LeafIcon: React.FC<LeafIconProps> = ({ 
  width = 24, 
  height = 24, 
  strokeColor = "#073318",
  accentColor = "#B2D534"
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2V22"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 18.9587L19.7 15.2188"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 13.9589L19.37 10.3789"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 8.96172L17.03 6.51172"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12.6103 2.21C12.2503 1.93 11.7503 1.93 11.3903 2.21C9.49032 3.66 3.88028 8.39 3.91028 13.9C3.91028 18.36 7.54031 22 12.0103 22C16.4803 22 20.1103 18.37 20.1103 13.91C20.1203 8.48 14.5003 3.67 12.6103 2.21Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeMiterlimit="10"
      />
    </Svg>
  );
};

export default LeafIcon;
