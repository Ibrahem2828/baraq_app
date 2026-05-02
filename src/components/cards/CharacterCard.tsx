import React from "react";
import { ImageSourcePropType, View } from "react-native";

import { spacing } from "../../theme";
import { AppAvatar, AppBadge, AppCard, AppText } from "../ui";

type CharacterCardProps = {
  name: string;
  role: string;
  color: string;
  imageSource?: ImageSourcePropType;
  onPress?: () => void;
};

export const CharacterCard = ({
  color,
  imageSource,
  name,
  onPress,
  role,
}: CharacterCardProps) => (
  <AppCard onPress={onPress} style={{ gap: spacing.lg }} variant="elevated">
    <View style={{ alignItems: "center", gap: spacing.md }}>
      <AppAvatar backgroundColor={color} label={name} size={72} source={imageSource} />
      <View style={{ alignItems: "center", gap: spacing.xs }}>
        <AppText align="center" variant="title" weight="semiBold">
          {name}
        </AppText>
        <AppBadge label={role} tone="neutral" />
      </View>
    </View>
  </AppCard>
);
