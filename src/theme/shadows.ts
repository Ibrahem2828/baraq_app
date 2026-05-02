import { Platform, ViewStyle } from "react-native";

import { colors } from "./colors";

const baseShadow = (shadowOpacity: number, shadowRadius: number, elevation: number): ViewStyle => ({
  shadowColor: colors.neutral.black,
  shadowOffset: {
    width: 0,
    height: Math.max(2, Math.round(shadowRadius / 2)),
  },
  shadowOpacity,
  shadowRadius,
  elevation,
});

const none: ViewStyle = {};

export const shadows = {
  none,
  sm: Platform.select<ViewStyle>({
    ios: baseShadow(0.08, 6, 2),
    android: baseShadow(0, 0, 2),
    default: baseShadow(0.08, 6, 2),
  }) ?? {},
  md: Platform.select<ViewStyle>({
    ios: baseShadow(0.12, 10, 4),
    android: baseShadow(0, 0, 4),
    default: baseShadow(0.12, 10, 4),
  }) ?? {},
  lg: Platform.select<ViewStyle>({
    ios: baseShadow(0.16, 18, 8),
    android: baseShadow(0, 0, 8),
    default: baseShadow(0.16, 18, 8),
  }) ?? {},
} as const;

export type ShadowToken = keyof typeof shadows;
