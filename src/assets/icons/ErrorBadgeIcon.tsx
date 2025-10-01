import React from 'react';
import Svg, { Rect, Path } from 'react-native-svg';

interface ErrorBadgeIconProps {
  width?: number;
  height?: number;
}

const ErrorBadgeIcon: React.FC<ErrorBadgeIconProps> = ({ width = 56, height = 56 }) => (
  <Svg width={width} height={height} viewBox="0 0 56 56" fill="none">
    <Rect x="4" y="4" width="48" height="48" rx="24" fill="#FEE4E2" />
    <Rect x="4" y="4" width="48" height="48" rx="24" stroke="#FEF3F2" strokeWidth="8" />
    <Path d="M28 24V28M28 32H28.01M38 28C38 33.5228 33.5228 38 28 38C22.4772 38 18 33.5228 18 28C18 22.4772 22.4772 18 28 18C33.5228 18 38 22.4772 38 28Z" stroke="#D92D20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export default ErrorBadgeIcon;


