import React from 'react';
import { Image, ImageSourcePropType } from 'react-native';
import logo from '../logo.png';

interface LogoProps {
  height?: number;
  width?: number;
}

function Logo1({ height = 40, width = 40 }: LogoProps) {
  return (
    <Image 
      source={logo as ImageSourcePropType} 
      style={{ 
        height,
        width,
        resizeMode: 'contain'
      }} 
    />
  );
}

export default Logo1;
