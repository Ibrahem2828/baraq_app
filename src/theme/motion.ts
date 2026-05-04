import { Easing } from "react-native";

export const motionDurations = {
  fast: 120,
  normal: 220,
  slow: 360,
} as const;

export const motionEasing = {
  standard: Easing.out(Easing.cubic),
  emphasized: Easing.bezier(0.2, 0.8, 0.2, 1),
  press: Easing.out(Easing.quad),
} as const;

export const motionPresets = {
  fadeIn: {
    duration: motionDurations.normal,
    easing: motionEasing.standard,
  },
  slideUp: {
    duration: motionDurations.normal,
    translateY: 16,
    easing: motionEasing.emphasized,
  },
  scaleIn: {
    duration: motionDurations.normal,
    initialScale: 0.96,
    easing: motionEasing.emphasized,
  },
  pressScale: {
    scaleTo: 0.975,
    duration: motionDurations.fast,
    easing: motionEasing.press,
  },
  staggeredCards: {
    step: 70,
  },
} as const;
