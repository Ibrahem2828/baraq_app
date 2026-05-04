import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppText } from "./AppText";

type ProgressTone = "primary" | "blue" | "green" | "purple" | "gold";

type AppProgressBarProps = {
  progress: number;
  label?: string;
  height?: number;
  tone?: ProgressTone;
  style?: StyleProp<ViewStyle>;
};

export const AppProgressBar = ({
  height = 10,
  label,
  progress,
  style,
  tone = "primary",
}: AppProgressBarProps) => {
  const { colors } = useAppTheme();
  const normalized = Math.max(0, Math.min(1, progress));

  const toneMap: Record<ProgressTone, string> = {
    primary: colors.brand.primary,
    blue: colors.brand.blue,
    green: colors.brand.green,
    purple: colors.brand.purple,
    gold: colors.brand.gold,
  };

  return (
    <View style={[{ gap: spacing.sm }, style]}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <View
        style={{
          height,
          overflow: "hidden",
          borderRadius: radius.full,
          backgroundColor: colors.surface.muted,
        }}
      >
        <View
          style={{
            width: `${normalized * 100}%`,
            height: "100%",
            borderRadius: radius.full,
            backgroundColor: toneMap[tone],
          }}
        />
      </View>
    </View>
  );
};
