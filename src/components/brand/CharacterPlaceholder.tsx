import React from "react";
import { Image, ImageSourcePropType, StyleProp, View, ViewStyle } from "react-native";

import { assets } from "../../assets/assets";
import { CHARACTERS, CharacterKey } from "../../config/constants";
import { colors, radius, spacing } from "../../theme";
import { AppBadge, AppCard, AppText } from "../ui";

type CharacterPlaceholderProps = {
  characterKey?: CharacterKey;
  title?: string;
  subtitle?: string;
  imageSource?: ImageSourcePropType | null;
  accentColor?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

const softToneMap: Record<CharacterKey, string> = {
  khota: "#FFF0F1",
  fahes: "#EAF4FF",
  kholasa: "#FFF0F7",
  rasheed: "#EDF9F1",
  sada: "#F3EEFF",
};

export const CharacterPlaceholder = ({
  accentColor,
  characterKey = "khota",
  compact = false,
  imageSource,
  style,
  subtitle,
  title,
}: CharacterPlaceholderProps) => {
  const characterMeta = CHARACTERS[characterKey];
  const resolvedAccent =
    accentColor ??
    colors.characters[characterKey];
  const defaultImage = assets.characters[characterKey].full;
  const source = imageSource ?? defaultImage ?? null;
  const visualHeight = compact ? 180 : 260;

  return (
    <AppCard
      padding={compact ? spacing.lg : spacing.xl}
      style={[
        {
          gap: spacing.lg,
          borderColor: resolvedAccent,
          backgroundColor: softToneMap[characterKey],
        },
        style,
      ]}
      variant="default"
    >
      <View
        testID="character-visual"
        style={{
          height: visualHeight,
          overflow: "hidden",
          borderRadius: radius.xl,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.neutral.white,
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: resolvedAccent,
            opacity: 0.12,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: -10,
            left: -6,
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: resolvedAccent,
            opacity: 0.08,
          }}
        />

        {source ? (
          <Image
            resizeMode="contain"
            source={source}
            style={{
              width: "92%",
              height: "92%",
            }}
          />
        ) : (
          <AppText color={resolvedAccent} variant="h1" weight="bold">
            {characterMeta.name}
          </AppText>
        )}
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppBadge label={characterMeta.role} tone="neutral" />
        <AppText variant="title" weight="bold">
          {title ?? characterMeta.name}
        </AppText>
        {subtitle ? (
          <AppText color="text.secondary" variant="bodySmall">
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </AppCard>
  );
};
