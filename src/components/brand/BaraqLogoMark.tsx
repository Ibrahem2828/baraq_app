import React from "react";
import { Image, StyleProp, View, ViewStyle } from "react-native";

import { assets } from "../../assets/assets";
import { APP_BRAND } from "../../config/constants";
import { colors, spacing } from "../../theme";
import { AppText } from "../ui";
import { GemCluster } from "./GemCluster";

type BaraqLogoMarkProps = {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  useWordmarkImage?: boolean;
  align?: "center" | "flex-start";
  style?: StyleProp<ViewStyle>;
};

const sizeMap = {
  sm: {
    icon: 56,
    wordmarkWidth: 112,
  },
  md: {
    icon: 72,
    wordmarkWidth: 156,
  },
  lg: {
    icon: 96,
    wordmarkWidth: 196,
  },
} as const;

export const BaraqLogoMark = ({
  align = "center",
  showTagline = false,
  size = "md",
  style,
  useWordmarkImage = true,
}: BaraqLogoMarkProps) => {
  const dimensions = sizeMap[size];

  return (
    <View
      style={[
        {
          alignItems: align,
          justifyContent: "center",
          gap: spacing.md,
        },
        style,
      ]}
    >
      {assets.logos.icon ? (
        <Image
          resizeMode="contain"
          source={assets.logos.icon}
          style={{
            width: dimensions.icon,
            height: dimensions.icon,
          }}
        />
      ) : (
        <GemCluster size={dimensions.icon} />
      )}

      {useWordmarkImage && assets.logos.wordmark ? (
        <Image
          resizeMode="contain"
          source={assets.logos.wordmark}
          style={{
            width: dimensions.wordmarkWidth,
            height: Math.round(dimensions.wordmarkWidth * 0.34),
          }}
        />
      ) : (
        <AppText
          color={colors.brand.primary}
          variant={size === "lg" ? "display" : size === "md" ? "h1" : "h2"}
          weight="bold"
        >
          {APP_BRAND.arabicName}
        </AppText>
      )}

      {showTagline ? (
        <AppText align={align === "center" ? "center" : "right"} color="text.secondary" variant="bodySmall">
          {APP_BRAND.tagline}
        </AppText>
      ) : null}
    </View>
  );
};
