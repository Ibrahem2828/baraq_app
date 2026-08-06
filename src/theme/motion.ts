import { Easing } from "react-native";

export const motionDurations = {
  instant: 0,
  fast: 140,
  normal: 220,
  slow: 320,
  success: 520,
} as const;

export const motionEasing = {
  standard: Easing.out(Easing.cubic),
  emphasized: Easing.bezier(0.2, 0.8, 0.2, 1),
  enter: Easing.out(Easing.cubic),
  exit: Easing.in(Easing.cubic),
  press: Easing.out(Easing.quad),
} as const;

export const motionPresets = {
  fadeIn: {
    duration: motionDurations.normal,
    easing: motionEasing.enter,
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
    scaleTo: 0.985,
    duration: motionDurations.fast,
    easing: motionEasing.press,
  },
  staggeredCards: {
    step: 70,
  },
} as const;