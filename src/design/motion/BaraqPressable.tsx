import React, { PropsWithChildren } from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { motionDurations } from "../../theme/motion";
import { useReducedMotion } from "./useReducedMotion";

type BaraqPressableProps = PropsWithChildren<
  Omit<PressableProps, "style"> & {
    containerStyle?: StyleProp<ViewStyle>;
    scaleTo?: number;
    style?: PressableProps["style"];
  }
>;

export const BaraqPressable = ({
  children,
  containerStyle,
  disabled = false,
  onPressIn,
  onPressOut,
  scaleTo = 0.985,
  style,
  ...rest
}: BaraqPressableProps) => {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const duration = reducedMotion ? 0 : motionDurations.fast;
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const animate = (value: number) => {
    scale.value = withTiming(value, { duration });
  };

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={(event) => {
          if (!disabled) animate(scaleTo);
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          animate(1);
          onPressOut?.(event);
        }}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};