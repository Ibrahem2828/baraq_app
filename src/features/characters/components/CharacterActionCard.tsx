import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppIcon, AppIconName, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";

type CharacterActionCardProps = {
  title: string;
  description: string;
  actionLabel: string;
  onPress: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  icon?: AppIconName;
  accentColor?: string;
};

export const CharacterActionCard = ({
  accentColor,
  actionLabel,
  description,
  icon,
  onPress,
  onSecondaryAction,
  secondaryActionLabel,
  title,
}: CharacterActionCardProps) => {
  const { colors } = useAppTheme();
  const tint = accentColor ?? colors.brand.primary;

  return (
    <AppCard style={{ gap: spacing.lg }} variant="default">
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
        {icon ? (
          <View
            style={{
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.full,
              backgroundColor: withOpacity(tint, 14),
            }}
          >
            <AppIcon color={tint} name={icon} size={20} />
          </View>
        ) : null}
        <View style={{ flex: 1, gap: spacing.sm }}>
          <AppText variant="title" weight="semiBold">
            {title}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            {description}
          </AppText>
        </View>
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
};
