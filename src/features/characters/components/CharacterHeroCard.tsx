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
};

export const CharacterHeroCard = ({
  accentColor,
  description,
  imageSource,
  name,
  role,
  statusLabel,
  title,
}: CharacterHeroCardProps) => {
  const { colors } = useAppTheme();

  return (
    <AppCard
      style={{
        gap: spacing.lg,
        backgroundColor: colors.surface.card,
        borderColor: accentColor,
      }}
      variant="elevated"
    >
      <View
        style={{
          overflow: "hidden",
          borderRadius: radius.xl,
          backgroundColor: withOpacity(accentColor, 12),
        }}
      >
        <Image
          resizeMode="contain"
          source={imageSource}
          style={{
            width: "100%",
            height: 220,
          }}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
          <AppBadge label={role} tone="neutral" />
          {statusLabel ? <AppBadge label={statusLabel} tone="blue" /> : null}
        </View>
        <AppText color={accentColor} variant="label" weight="bold">
          {name}
        </AppText>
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
