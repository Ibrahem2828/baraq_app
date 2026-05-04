import { useMemo } from "react";
import { Animated } from "react-native";

import { motionDurations, motionEasing, motionPresets } from "../theme/motion";
import { useThemeStore } from "../store/themeStore";

export const useMotion = () => {
  const motionEnabled = useThemeStore((state) => state.motionEnabled);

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
