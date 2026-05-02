import React from "react";
import { Pressable, View } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { spacing } from "../../theme";
import { AppText } from "../ui";

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

export const SectionHeader = ({
  actionLabel,
  onAction,
  title,
}: SectionHeaderProps) => (
  <View
    style={{
      flexDirection: getDirectionalRow(),
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
    }}
  >
    <AppText variant="title" weight="semiBold">
      {title}
    </AppText>
    {actionLabel && onAction ? (
      <Pressable onPress={onAction}>
        <AppText color="brand.primary" variant="label" weight="semiBold">
          {actionLabel}
        </AppText>
      </Pressable>
    ) : null}
  </View>
);
