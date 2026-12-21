import { controls } from "./controls";
import { colors } from "./colors";
import { motionDurations, motionEasing, motionPresets } from "./motion";
import { radius } from "./radius";
import { shadows } from "./shadows";
import { spacing } from "./spacing";
import { appThemes } from "./themes";
import { typography } from "./typography";

export * from "./colors";
export * from "./contrast";
export { controls, progressFraction, readableInk } from "./controls";
export * from "./motion";
export * from "./radius";
export * from "./shadows";
export * from "./spacing";
export * from "./themes";
export * from "./typography";

export const theme = {
  appThemes,
  controls,
  colors,
  motion: {
    durations: motionDurations,
    easing: motionEasing,
    presets: motionPresets,
  },
  typography,
  spacing,
  radius,
  shadows,
} as const;

export type Theme = typeof theme;
export type ThemeColors = typeof colors;
