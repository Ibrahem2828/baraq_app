import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { colors, radius, spacing } from "../../theme";
import { AppText } from "./AppText";

type BadgeTone =
  | "neutral"
  | "primary"
  | "blue"
  | "green"
  | "red"
  | "purple"
  | "gold"
  | "pink"
  | "success"
  | "warning"
  | "error"
  | "info";

type AppBadgeProps = {
  label: string;
  tone?: BadgeTone;
  variant?: "soft" | "solid";
  style?: StyleProp<ViewStyle>;
};

const toneMap = {
  neutral: {
    soft: { backgroundColor: colors.surface.muted, textColor: colors.text.secondary },
    solid: { backgroundColor: colors.neutral.gray700, textColor: colors.text.inverse },
  },
  primary: {
    soft: { backgroundColor: colors.neutral.gray100, textColor: colors.brand.primary },
    solid: { backgroundColor: colors.brand.primary, textColor: colors.text.inverse },
  },
  blue: {
    soft: { backgroundColor: colors.semantic.infoLight, textColor: colors.brand.blue },
    solid: { backgroundColor: colors.brand.blue, textColor: colors.text.inverse },
  },
  green: {
    soft: { backgroundColor: colors.semantic.successLight, textColor: colors.brand.green },
    solid: { backgroundColor: colors.brand.green, textColor: colors.text.inverse },
  },
  red: {
    soft: { backgroundColor: colors.semantic.errorLight, textColor: colors.brand.red },
    solid: { backgroundColor: colors.brand.red, textColor: colors.text.inverse },
  },
  purple: {
    soft: { backgroundColor: "#EFE7FE", textColor: colors.brand.purple },
    solid: { backgroundColor: colors.brand.purple, textColor: colors.text.inverse },
  },
  gold: {
    soft: { backgroundColor: "#FFF5D9", textColor: colors.brand.gold },
    solid: { backgroundColor: colors.brand.gold, textColor: colors.neutral.black },
  },
  pink: {
    soft: { backgroundColor: "#FFE8F2", textColor: colors.brand.pink },
    solid: { backgroundColor: colors.brand.pink, textColor: colors.text.inverse },
  },
  success: {
    soft: { backgroundColor: colors.semantic.successLight, textColor: colors.semantic.success },
    solid: { backgroundColor: colors.semantic.success, textColor: colors.text.inverse },
  },
  warning: {
    soft: { backgroundColor: colors.semantic.warningLight, textColor: colors.semantic.warning },
    solid: { backgroundColor: colors.semantic.warning, textColor: colors.neutral.black },
  },
  error: {
    soft: { backgroundColor: colors.semantic.errorLight, textColor: colors.semantic.error },
    solid: { backgroundColor: colors.semantic.error, textColor: colors.text.inverse },
  },
  info: {
    soft: { backgroundColor: colors.semantic.infoLight, textColor: colors.semantic.info },
    solid: { backgroundColor: colors.semantic.info, textColor: colors.text.inverse },
  },
} as const;

export const AppBadge = ({
  label,
  style,
  tone = "neutral",
  variant = "soft",
}: AppBadgeProps) => {
  const palette = toneMap[tone][variant];

  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          borderRadius: radius.full,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
          backgroundColor: palette.backgroundColor,
        },
        style,
      ]}
    >
      <AppText color={palette.textColor} variant="caption" weight="semiBold">
        {label}
      </AppText>
    </View>
  );
};
