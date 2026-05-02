import React from "react";
import { View } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { spacing } from "../../theme";
import { AppText } from "../ui";

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  leftAction?: React.ReactNode;
  rightAction?: React.ReactNode;
};

export const ScreenHeader = ({
  leftAction,
  rightAction,
  subtitle,
  title,
}: ScreenHeaderProps) => (
  <View style={{ gap: spacing.md }}>
    <View
      style={{
        flexDirection: getDirectionalRow(),
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: spacing.md,
      }}
    >
      {leftAction ?? <View />}
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="h1" weight="bold">
          {title}
        </AppText>
        {subtitle ? (
          <AppText color="text.secondary" variant="bodySmall">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {rightAction ?? <View />}
    </View>
  </View>
);
