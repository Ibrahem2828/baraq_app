import React, { useEffect } from "react";
import { type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useReducedMotion } from "../../design/motion";
import { useAppTheme } from "../../hooks/useAppTheme";
import { radius } from "../../theme";

type AppSkeletonProps = {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Placeholder block for loading lists/cards. Pulses opacity only (runs on the
 * UI thread, no layout work); static when reduced motion is on. Hidden from
 * screen readers, the surrounding container should announce loading instead.
 */
export const AppSkeleton = ({ borderRadius = radius.md, height = 16, style, width = "100%" }: AppSkeletonProps) => {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      opacity.value = 0.7;
      return;
    }
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.45, { duration: 800, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
  }, [opacity, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius, backgroundColor: colors.surface.muted }, style, animatedStyle]}
    />
  );
};
