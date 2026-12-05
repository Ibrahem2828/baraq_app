import React from "react";
import { View } from "react-native";

import { AppText } from "../../components/ui/AppText";
import { getDirectionalRow } from "../../config/rtl";
import { spacing } from "../../theme";
import { BaraqGoldThread } from "../motion/BaraqGoldThread";

type BaraqSectionHeaderProps = {
  action?: React.ReactNode;
  description?: string;
  title: string;
  showThread?: boolean;
};

export const BaraqSectionHeader = ({ action, description, showThread = true, title }: BaraqSectionHeaderProps) => (
  <View style={{ gap: spacing.xs }}>
    <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.md, justifyContent: "space-between" }}>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="h2" weight="bold">{title}</AppText>
        {showThread ? <BaraqGoldThread variant="title" /> : null}
      </View>
      {action}
    </View>
    {description ? <AppText color="text.secondary" variant="bodySmall">{description}</AppText> : null}
  </View>
);