import React from "react";
import { Image, ImageSourcePropType, View } from "react-native";

import { AppBadge, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";

type CharacterHeroCardProps = {
  name: string;
  role: string;
  title: string;
  description: string;
  accentColor: string;
  imageSource: ImageSourcePropType;
  statusLabel?: string;
  /** Badge tone for the status label; each character screen passes its own colour. */
  statusTone?: React.ComponentProps<typeof AppBadge>["tone"];
};

export const CharacterHeroCard = ({
  accentColor,
  description,
  imageSource,
  name,
  role,
  statusLabel,
  statusTone = "blue",
  title,
}: CharacterHeroCardProps) => {
  const { colors } = useAppTheme();

  return (
    <AppCard
      style={{
        gap: spacing.md,
        backgroundColor: colors.surface.card,
        borderColor: colors.surface.border,
      }}
      variant="elevated"
    >
      {/* Compact on purpose: the artwork is identity, the task below it is the content. A full-width
          220 dp picture pushed the first field of every create and detail screen below mid-screen. */}
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            overflow: "hidden",
            borderRadius: radius.full,
            backgroundColor: withOpacity(accentColor, 12),
          }}
        >
          <Image resizeMode="contain" source={imageSource} style={{ width: 48, height: 48 }} />
        </View>

        <View style={{ flex: 1, gap: spacing.xs }}>
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.xs }}>
            <AppBadge label={role} tone="neutral" />
            {statusLabel ? <AppBadge label={statusLabel} tone={statusTone} /> : null}
          </View>
          <AppText color={accentColor} variant="label" weight="bold">
            {name}
          </AppText>
        </View>
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="h2" weight="bold">
          {title}
        </AppText>
        <AppText color="text.secondary" variant="body">
          {description}
        </AppText>
      </View>
    </AppCard>
  );
};
