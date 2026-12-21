import React from "react";
import { View } from "react-native";

import { AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";

export const SectionCard = ({ children }: { children: React.ReactNode }) => (
  <AppCard style={{ gap: spacing.md }} variant="elevated">
    {children}
  </AppCard>
);

export const Step = ({
  icon,
  text,
}: {
  icon: React.ComponentProps<typeof AppIcon>["name"];
  text: string;
}) => (
  <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
    <AppIcon color="brand.primary" name={icon} size={22} />
    <AppText style={{ flex: 1 }} variant="body">
      {text}
    </AppText>
  </View>
);
