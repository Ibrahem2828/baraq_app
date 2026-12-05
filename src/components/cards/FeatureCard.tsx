import React from "react";
import { View } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";
import { spacing } from "../../theme";
import { AppBadge, AppButton, AppCard, AppText } from "../ui";

type FeatureCardTone = "blue" | "green" | "purple" | "gold" | "neutral";

type FeatureCardProps = {
  title: string;
  description: string;
  actionLabel: string;
  tone?: FeatureCardTone;
  onPress?: () => void;
};

export const FeatureCard = ({
  actionLabel,
  description,
  onPress,
  title,
  tone = "neutral",
}: FeatureCardProps) => {
  const { colors } = useAppTheme();

  const toneMap: Record<FeatureCardTone, { badgeTone: React.ComponentProps<typeof AppBadge>["tone"]; borderColor: string }> =
    {
      blue: { badgeTone: "blue", borderColor: colors.brand.blue },
      green: { badgeTone: "green", borderColor: colors.brand.green },
      purple: { badgeTone: "purple", borderColor: colors.brand.purple },
      gold: { badgeTone: "gold", borderColor: colors.brand.gold },
      neutral: { badgeTone: "primary", borderColor: colors.surface.border },
    };

  const palette = toneMap[tone];

  return (
    <AppCard style={{ gap: spacing.lg, borderColor: palette.borderColor }} variant="elevated">
      <View style={{ gap: spacing.sm }}>
        <AppBadge label="ميزة" tone={palette.badgeTone} />
        <AppText variant="title" weight="semiBold">
          {title}
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          {description}
        </AppText>
      </View>
      <AppButton
        fullWidth
        onPress={onPress}
        size="sm"
        title={actionLabel}
        variant={tone === "neutral" ? "secondary" : "primary"}
      />
    </AppCard>
  );
};
