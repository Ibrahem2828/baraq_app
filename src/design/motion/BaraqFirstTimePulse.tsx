import React, { PropsWithChildren, useEffect } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";

import { motionDurations } from "../../theme/motion";
import { useFirstTimePulse } from "./useFirstTimePulse";
import { useReducedMotion } from "./useReducedMotion";

type BaraqFirstTimePulseProps = PropsWithChildren<{
  enabled?: boolean;
  featureId: string;
  style?: StyleProp<ViewStyle>;
}>;

export const BaraqFirstTimePulse = ({ children, enabled = true, featureId, style }: BaraqFirstTimePulseProps) => {
  const { dismiss, isVisible } = useFirstTimePulse(featureId, enabled);
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!isVisible) return;
    const duration = reducedMotion ? 0 : motionDurations.success;
    scale.value = withSequence(withTiming(1.035, { duration: duration / 2 }), withTiming(1, { duration: duration / 2 }));
    dismiss();
  }, [dismiss, isVisible, reducedMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return <Animated.View style={[animatedStyle, style]}>{children}</Animated.View>;
};