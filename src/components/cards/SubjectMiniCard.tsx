import React from "react";
import { View } from "react-native";

import { colors, spacing } from "../../theme";
import { AppCard, AppText } from "../ui";

type SubjectMiniCardProps = {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress?: () => void;
};

export const SubjectMiniCard = ({
  onPress,
  selected = false,
  subtitle,
  title,
}: SubjectMiniCardProps) => (
  <AppCard
    onPress={onPress}
    style={{
      gap: spacing.xs,
      borderColor: selected ? colors.brand.primary : colors.surface.border,
      backgroundColor: selected ? colors.neutral.gray100 : colors.surface.card,
    }}
    variant="default"
  >
    <View style={{ gap: spacing.xs }}>
      <AppText color={selected ? "brand.primary" : "text.primary"} variant="title" weight="semiBold">
        {title}
      </AppText>
      {subtitle ? (
        <AppText color="text.secondary" variant="caption">
          {subtitle}
        </AppText>
      ) : null}
    </View>
  </AppCard>
);
