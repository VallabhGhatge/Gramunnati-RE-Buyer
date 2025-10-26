import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface TreeIconProps {
  width?: number;
  height?: number;
  strokeColor?: string;
  accentColor?: string;
}

const TreeIcon: React.FC<TreeIconProps> = ({ 
  width = 24, 
  height = 24, 
  strokeColor = "#073318",
  accentColor = "#B2D534"
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22V18"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16.1694 10.0603H7.82933C6.64933 10.0603 6.23934 9.27031 6.92934 8.31031L11.0994 2.47031C11.5894 1.77031 12.4094 1.77031 12.8894 2.47031L17.0593 8.31031C17.7593 9.27031 17.3494 10.0603 16.1694 10.0603Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17.5894 17.9986H6.41937C4.83937 17.9986 4.29937 16.9486 5.22937 15.6686L9.21936 10.0586H14.7894L18.7794 15.6686C19.7094 16.9486 19.1694 17.9986 17.5894 17.9986Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default TreeIcon;
