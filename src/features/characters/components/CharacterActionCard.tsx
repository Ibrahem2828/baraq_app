import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

type CharacterActionCardProps = {
  title: string;
  description: string;
  actionLabel: string;
  onPress: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
};

export const CharacterActionCard = ({
  actionLabel,
  description,
  onPress,
  onSecondaryAction,
  secondaryActionLabel,
  title,
}: CharacterActionCardProps) => (
  <AppCard style={{ gap: spacing.lg }} variant="default">
    <View style={{ gap: spacing.sm }}>
      <AppText variant="title" weight="semiBold">
        {title}
      </AppText>
      <AppText color="text.secondary" variant="bodySmall">
        {description}
      </AppText>
    </View>

    <View style={{ gap: spacing.sm }}>
      <AppButton fullWidth onPress={onPress} size="sm" title={actionLabel} />
      {secondaryActionLabel && onSecondaryAction ? (
        <AppButton
          fullWidth
          onPress={onSecondaryAction}
          size="sm"
          title={secondaryActionLabel}
          variant="secondary"
        />
      ) : null}
    </View>
  </AppCard>
);
