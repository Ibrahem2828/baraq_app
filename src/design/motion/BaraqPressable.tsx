import React, { PropsWithChildren } from "react";
import { Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { motionDurations } from "../../theme/motion";
import { useReducedMotion } from "./useReducedMotion";

// A light tap on every interactive press, app-wide, since every button/chip/
// card/list row is built on this one component. Best-effort: haptics aren't
// available on web and can reject on some devices/simulators, so failures
// are swallowed rather than surfaced.
const triggerHapticTap = () => {
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
};

type BaraqPressableProps = PropsWithChildren<
  Omit<PressableProps, "style"> & {
    containerStyle?: StyleProp<ViewStyle>;
    scaleTo?: number;
    style?: PressableProps["style"];
    haptic?: boolean;
  }
>;

export const BaraqPressable = ({
  children,
  containerStyle,
  disabled = false,
  haptic = true,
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
          if (!disabled) {
            animate(scaleTo);
            if (haptic) triggerHapticTap();
          }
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