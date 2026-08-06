import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

import { useThemeStore } from "../../store/themeStore";

export const useReducedMotion = (): boolean => {
  const motionEnabled = useThemeStore((state) => state.motionEnabled);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setSystemReducedMotion(value);
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setSystemReducedMotion);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return systemReducedMotion || !motionEnabled;
};