import React from "react";
import { View } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";
import { spacing, withOpacity } from "../../theme";
import { AppCard, AppText } from "../ui";

type StatCardTone = "blue" | "green" | "red" | "purple" | "gold" | "neutral";

type StatCardProps = {
  title: string;
  value: string;
  subtitle?: string;
  tone?: StatCardTone;
};

export const StatCard = ({
  subtitle,
  title,
  tone = "neutral",
  value,
}: StatCardProps) => {
  const { colors } = useAppTheme();

  const toneStyles: Record<StatCardTone, { accent: string; background: string }> = {
    blue: { accent: colors.brand.blue, background: colors.semantic.infoLight },
    green: { accent: colors.brand.green, background: colors.semantic.successLight },
    red: { accent: colors.brand.red, background: colors.semantic.errorLight },
    purple: { accent: colors.brand.purple, background: withOpacity(colors.brand.purple, 14) },
    gold: { accent: colors.brand.gold, background: withOpacity(colors.brand.gold, 14) },
    neutral: { accent: colors.brand.primary, background: colors.surface.card },
  };

  const palette = toneStyles[tone];

  return (
    <AppCard
      style={{
        gap: spacing.md,
        backgroundColor: palette.background,
        borderColor: palette.accent,
      }}
      variant="default"
    >
      <View style={{ gap: spacing.xs }}>
        <AppText color="text.secondary" variant="label">
          {title}
        </AppText>
        <AppText color={palette.accent} variant="h2" weight="bold">
          {value}
        </AppText>
      </View>
      {subtitle ? (
        <AppText color="text.secondary" variant="caption">
          {subtitle}
        </AppText>
      ) : null}
    </AppCard>
  );
};
