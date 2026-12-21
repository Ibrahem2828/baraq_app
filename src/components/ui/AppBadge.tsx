import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { ensureContrast, radius, readableTextOn, spacing } from "../../theme";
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
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export const AppBadge = ({
  icon,
  label,
  style,
  tone = "neutral",
  variant = "soft",
}: AppBadgeProps) => {
  const { colors } = useAppTheme();

  const toneMap = {
    neutral: {
      soft: { backgroundColor: colors.surface.muted, textColor: colors.text.secondary },
      solid: { backgroundColor: colors.neutral.gray700, textColor: colors.text.inverse },
    },
    primary: {
      soft: { backgroundColor: colors.surface.muted, textColor: colors.brand.primary },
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
      soft: { backgroundColor: colors.surface.muted, textColor: colors.brand.purple },
      solid: { backgroundColor: colors.brand.purple, textColor: colors.text.inverse },
    },
    gold: {
      soft: { backgroundColor: colors.semantic.warningLight, textColor: colors.brand.gold },
      solid: { backgroundColor: colors.brand.gold, textColor: colors.neutral.black },
    },
    pink: {
      soft: { backgroundColor: colors.surface.muted, textColor: colors.brand.pink },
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

  const palette = toneMap[tone][variant];
  // Tone colours are brand accents; on a tinted chip they can fall below 4.5:1 (gold, pink, green,
  // blue in the light theme). Keep the hue but darken/lighten the label until it is readable.
  const labelColor =
    variant === "soft"
      ? ensureContrast(palette.textColor, palette.backgroundColor)
      : readableTextOn(palette.backgroundColor);

  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          flexDirection: getDirectionalRow(),
          alignItems: "center",
          gap: spacing.xs,
          borderRadius: radius.full,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
          backgroundColor: palette.backgroundColor,
        },
        style,
      ]}
    >
      {icon}
      <AppText color={labelColor} variant="caption" weight="semiBold">
        {label}
      </AppText>
    </View>
  );
};
