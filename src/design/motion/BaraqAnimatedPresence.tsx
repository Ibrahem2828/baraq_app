import React, { PropsWithChildren, useEffect } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { motionDurations } from "../../theme/motion";
import { useReducedMotion } from "./useReducedMotion";

type BaraqAnimatedPresenceProps = PropsWithChildren<{
  delay?: number;
  duration?: number;
  fromScale?: number;
  fromY?: number;
  style?: StyleProp<ViewStyle>;
}>;

export const BaraqAnimatedPresence = ({
  children,
  delay = 0,
  duration = motionDurations.normal,
  fromScale = 1,
  fromY = 0,
  style,
}: BaraqAnimatedPresenceProps) => {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(reducedMotion ? 1 : 0);
  const translateY = useSharedValue(reducedMotion ? 0 : fromY);
  const scale = useSharedValue(reducedMotion ? 1 : fromScale);

  useEffect(() => {
    const resolvedDuration = reducedMotion ? 0 : duration;
    opacity.value = withDelay(delay, withTiming(1, { duration: resolvedDuration }));
    translateY.value = withDelay(delay, withTiming(0, { duration: resolvedDuration }));
    scale.value = withDelay(delay, withTiming(1, { duration: resolvedDuration }));
  }, [delay, duration, fromScale, fromY, opacity, reducedMotion, scale, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
};