import React, { PropsWithChildren, useEffect } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";

import { useAppTheme } from "../../hooks/useAppTheme";
import { motionDurations } from "../../theme/motion";
import { useReducedMotion } from "./useReducedMotion";

type BaraqLightTransitionProps = PropsWithChildren<{
  transitionId: number;
  style?: StyleProp<ViewStyle>;
}>;

export const BaraqLightTransition = ({ children, style, transitionId }: BaraqLightTransitionProps) => {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (transitionId === 0) return;
    const duration = reducedMotion ? 0 : motionDurations.normal;
    opacity.value = withSequence(withTiming(0.18, { duration: duration / 2 }), withTiming(0, { duration: duration / 2 }));
  }, [opacity, reducedMotion, transitionId]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[{ overflow: "hidden" }, style]}>
      {children}
      <Animated.View pointerEvents="none" style={[{ backgroundColor: colors.brand.gold, height: 2, left: 0, position: "absolute", right: 0, top: 0 }, animatedStyle]} />
    </Animated.View>
  );
};