import React from "react";
import { ImageSourcePropType, View } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { spacing, withOpacity } from "../../theme";
import { AppAvatar, AppCard, AppIcon, AppText } from "../ui";

type CharacterCardProps = {
  name: string;
  role: string;
  color: string;
  description?: string;
  imageSource?: ImageSourcePropType;
  onPress?: () => void;
};

export const CharacterCard = ({
  color,
  description,
  imageSource,
  name,
  onPress,
  role,
}: CharacterCardProps) => {
  const { colors } = useAppTheme();

  return (
    <AppCard onPress={onPress} style={{ borderColor: withOpacity(color, 35) }} variant="elevated">
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
        <AppAvatar backgroundColor={withOpacity(color, 16)} size={64} source={imageSource} />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText color={color} variant="caption" weight="bold">
            {role}
          </AppText>
          <AppText variant="title" weight="bold">
            {name}
          </AppText>
          {description ? (
            <AppText color="text.secondary" numberOfLines={2} variant="bodySmall">
              {description}
            </AppText>
          ) : null}
        </View>
        <AppIcon color={colors.text.muted} name="chevron-back" size={20} />
      </View>
    </AppCard>
  );
};
