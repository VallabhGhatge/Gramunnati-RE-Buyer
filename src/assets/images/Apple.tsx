import React from 'react';
import Svg, { Path } from 'react-native-svg';

const Apple: React.FC<any> = ({ height = 24, width = 24 }) => {
    return (
        <Svg width={width} height={height} viewBox="0 0 60 61" fill="none" >
        <Path d="M0 60.2H60V0.2H0V60.2Z" fill="black" />
        </Svg>
    );
};

export default Apple;