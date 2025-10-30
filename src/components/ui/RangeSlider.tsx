import React, { useState, useRef, useCallback } from 'react';
import { View, StyleSheet, PanResponder, Dimensions } from 'react-native';
import theme from '../../theme';

interface RangeSliderProps {
  min: number;
  max: number;
  minValue: number;
  maxValue: number;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
}

const RangeSlider: React.FC<RangeSliderProps> = ({
  min,
  max,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
}) => {
  const containerWidth = Dimensions.get('window').width - 80; // Accounting for padding
  const sliderWidth = containerWidth - 16; // Slider width minus handles

  const trackRef = useRef<View>(null);

  const getPositionFromValue = useCallback((value: number) => {
    const range = max - min;
    const percentage = ((value - min) / range) * 100;
    return (percentage / 100) * sliderWidth;
  }, [min, max, sliderWidth]);

  const getValueFromPosition = useCallback((position: number) => {
    const percentage = position / sliderWidth;
    const range = max - min;
    const value = min + (percentage * range);
    return Math.max(min, Math.min(Math.round(value), max));
  }, [min, max, sliderWidth]);

  const minHandlePosition = getPositionFromValue(minValue);
  const maxHandlePosition = getPositionFromValue(maxValue);

  const minHandleRef = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const newPosition = evt.nativeEvent.locationX;
        const newValue = Math.max(min, Math.min(getValueFromPosition(newPosition), maxValue - 1));
        onMinChange(newValue);
      },
      onPanResponderMove: (_, gestureState) => {
        const newPosition = Math.max(0, Math.min(gestureState.moveX - 40, sliderWidth));
        const newValue = Math.max(min, Math.min(getValueFromPosition(newPosition), maxValue - 1));
        onMinChange(newValue);
      },
      onPanResponderRelease: () => {},
    })
  );

  const maxHandleRef = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const newPosition = evt.nativeEvent.locationX;
        const newValue = Math.max(minValue + 1, Math.min(getValueFromPosition(newPosition), max));
        onMaxChange(newValue);
      },
      onPanResponderMove: (_, gestureState) => {
        const newPosition = Math.max(0, Math.min(gestureState.moveX - 40, sliderWidth));
        const newValue = Math.max(minValue + 1, Math.min(getValueFromPosition(newPosition), max));
        onMaxChange(newValue);
      },
      onPanResponderRelease: () => {},
    })
  );

  return (
    <View style={styles.container}>
      <View style={styles.slider} ref={trackRef}>
        {/* Track */}
        <View style={styles.track}>
          {/* Selected range */}
          <View 
            style={[
              styles.selectedTrack, 
              {
                left: minHandlePosition,
                width: maxHandlePosition - minHandlePosition,
              }
            ]} 
          />
        </View>

        {/* Min Handle */}
        <View
          style={[styles.handle, { left: minHandlePosition }]}
          {...minHandleRef.current.panHandlers}
        >
          <View style={styles.handleInner} />
        </View>

        {/* Max Handle */}
        <View
          style={[styles.handle, { left: maxHandlePosition }]}
          {...maxHandleRef.current.panHandlers}
        >
          <View style={styles.handleInner} />
        </View>
      </View>
    </View>
  );
};

export default RangeSlider;

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  slider: {
    height: 40,
    position: 'relative',
    justifyContent: 'center',
  },
  track: {
    height: 4,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 2,
    position: 'relative',
  },
  selectedTrack: {
    height: 4,
    backgroundColor: theme.colors.primary[600],
    borderRadius: 2,
    position: 'absolute',
  },
  handle: {
    position: 'absolute',
    width: 24,
    height: 24,
    marginLeft: -12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  handleInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.primary[600],
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
});

