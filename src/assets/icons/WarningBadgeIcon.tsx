import React from 'react';
import Svg, { Rect, Path } from 'react-native-svg';

interface WarningBadgeIconProps {
  width?: number;
  height?: number;
}

const WarningBadgeIcon: React.FC<WarningBadgeIconProps> = ({ width = 56, height = 56 }) => (
  <Svg width={width} height={height} viewBox="0 0 56 56" fill="none">
    <Rect x="4" y="4" width="48" height="48" rx="24" fill="#FEF0C7" />
    <Rect x="4" y="4" width="48" height="48" rx="24" stroke="#FFFAEB" strokeWidth="8" />
    <Path d="M28 24V28M28 32H28.01M24.0718 19.4359L19.1686 27.7846C18.6505 28.6643 18.3914 29.1041 18.4056 29.4789C18.4178 29.8065 18.5648 30.1117 18.8112 30.3224C19.0931 30.5651 19.6038 30.5651 20.6254 30.5651H35.3746C36.3962 30.5651 36.9069 30.5651 37.1888 30.3224C37.4352 30.1117 37.5822 29.8065 37.5944 29.4789C37.6086 29.1041 37.3495 28.6643 36.8314 27.7846L31.9282 19.4359C31.4214 18.5747 31.168 18.1441 30.8248 17.9862C30.5245 17.8481 30.1797 17.8481 29.8794 17.9862C29.536 18.1441 29.2826 18.5747 28.7758 19.4359L24.0718 19.4359Z" stroke="#DC6803" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export default WarningBadgeIcon;

