import React from "react";
import { Image, View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";

const decorative = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
} as const;

export const HomeHeader = ({ greeting, subtitle }: { greeting: string; subtitle: string }) => (
  <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
    <Image
      {...decorative}
      resizeMode="contain"
      source={assets.characters.khota.thumbnail}
      style={{ width: 56, height: 56 }}
    />
    <View style={{ flex: 1, gap: spacing.xs }}>
      <AppText variant="h2" weight="bold">
        {greeting}
      </AppText>
      <AppText color="text.secondary" variant="bodySmall">
        {subtitle}
      </AppText>
    </View>
  </View>
);
