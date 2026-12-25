import React from "react";
import { View } from "react-native";

import { AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing } from "../../../theme";

/** A visible, non-dismissable notice (warning tone, light/dark aware). */
export const NoticeBanner = ({ testID, text, title }: { testID?: string; text: string; title?: string }) => {
  const { colors } = useAppTheme();
  return (
    <View
      accessibilityRole="alert"
      style={{
        flexDirection: getDirectionalRow(),
        gap: spacing.sm,
        padding: spacing.md,
        borderRadius: radius.md,
        backgroundColor: colors.semantic.warningLight,
        alignItems: "flex-start",
      }}
      testID={testID}
    >
      <AppIcon color="semantic.warning" name="information-circle-outline" size={20} />
      <View style={{ flex: 1, gap: 2 }}>
        {title ? (
          <AppText color="text.primary" variant="bodySmall" weight="semiBold">
            {title}
          </AppText>
        ) : null}
        <AppText color="text.primary" variant="bodySmall">
          {text}
        </AppText>
      </View>
    </View>
  );
};
