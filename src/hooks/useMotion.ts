import { useMemo } from "react";
import { Animated } from "react-native";

import { useReducedMotion } from "../design/motion";
import { motionDurations, motionEasing, motionPresets } from "../theme/motion";
import { useThemeStore } from "../store/themeStore";

export const useMotion = () => {
  const preferenceEnabled = useThemeStore((state) => state.motionEnabled);
  const reducedMotion = useReducedMotion();
  const motionEnabled = preferenceEnabled && !reducedMotion;

  return useMemo(
    () => ({
      motionEnabled,
      durations: motionDurations,
      easing: motionEasing,
      presets: motionPresets,
      timing: (
        animatedValue: Animated.Value,
        toValue: number,
        duration: number = motionDurations.normal,
      ) =>
        Animated.timing(animatedValue, {
          toValue,
          duration: motionEnabled ? duration : 0,
          easing: motionEasing.standard,
          useNativeDriver: true,
        }),
    }),
    [motionEnabled],
  );
};