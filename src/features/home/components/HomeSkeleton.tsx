import React from "react";
import { View } from "react-native";

import { AppCard, AppSkeleton } from "../../../components/ui";
import { spacing } from "../../../theme";

type Props = {
  /** Announced once for screen readers; the blocks themselves are hidden from them. */
  label: string;
  /** Number of card placeholders. */
  cards?: number;
};

const CardSkeleton = () => (
  <AppCard style={{ gap: spacing.md }} variant="elevated">
    <AppSkeleton height={18} width="55%" />
    <AppSkeleton height={14} />
    <AppSkeleton height={14} width="80%" />
  </AppCard>
);

export const HomeSkeleton = ({ cards = 2, label }: Props) => (
  <View
    accessibilityLabel={label}
    accessibilityRole="progressbar"
    accessibilityState={{ busy: true }}
    accessible
    style={{ gap: spacing.md }}
  >
    {Array.from({ length: cards }, (_, index) => (
      <CardSkeleton key={index} />
    ))}
  </View>
);
