import React, { useEffect, useRef } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius } from "../../theme";
import { motionDurations } from "../../theme/motion";
import { useReducedMotion } from "./useReducedMotion";

type BaraqSuccessFlashProps = {
  eventId?: string | number | null;
  style?: StyleProp<ViewStyle>;
};

export const BaraqSuccessFlash = ({ eventId, style }: BaraqSuccessFlashProps) => {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const displayed = useRef<string | number | null>(null);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.96);

  useEffect(() => {
    if (eventId === null || eventId === undefined || displayed.current === eventId) return;
    displayed.current = eventId;
    const duration = reducedMotion ? 0 : motionDurations.success;
    opacity.value = withSequence(withTiming(0.9, { duration: duration / 3 }), withTiming(0, { duration: duration / 2 }));
    scale.value = withSequence(withTiming(1, { duration: duration / 3 }), withTiming(0.96, { duration: duration / 2 }));
  }, [eventId, opacity, reducedMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: 0 }, animatedStyle, style]}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={{
          alignSelf: "center",
          backgroundColor: colors.brand.gold,
          borderRadius: radius.full,
          height: 10,
          marginTop: 4,
          opacity: 0.7,
          width: 64,
        }}
      />
    </Animated.View>
  );
};