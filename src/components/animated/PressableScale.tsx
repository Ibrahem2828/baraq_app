import React, { PropsWithChildren, useRef } from "react";
import { Animated, Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";

import { useMotion } from "../../hooks/useMotion";

type PressableScaleProps = PropsWithChildren<
  Omit<PressableProps, "style"> & {
    style?: PressableProps["style"];
    containerStyle?: StyleProp<ViewStyle>;
    scaleTo?: number;
  }
>;

export const PressableScale = ({
  children,
  containerStyle,
  onPressIn,
  onPressOut,
  scaleTo,
  style,
  ...rest
}: PressableScaleProps) => {
  const scale = useRef(new Animated.Value(1)).current;
  const { durations, easing, motionEnabled, presets } = useMotion();
  const targetScale = scaleTo ?? presets.pressScale.scaleTo;

  const animateScale = (toValue: number) => {
    Animated.timing(scale, {
      toValue,
      duration: motionEnabled ? durations.fast : 0,
      easing: easing.press,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[containerStyle, { transform: [{ scale }] }]}>
      <Pressable
        {...rest}
        onPressIn={(event) => {
          animateScale(targetScale);
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          animateScale(1);
          onPressOut?.(event);
        }}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};
