import React from "react";
import { View } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { spacing } from "../../theme";
import { AppText } from "../ui";

type FormSectionProps = { title: string; hint?: string; children: React.ReactNode };

/** A titled block of a long form, with an optional one-line hint. */
export const FormSection = ({ title, hint, children }: FormSectionProps) => (
  <View style={{ gap: spacing.sm }}>
    <AppText variant="title" weight="semiBold">
      {title}
    </AppText>
    {hint ? (
      <AppText color="text.secondary" variant="bodySmall">
        {hint}
      </AppText>
    ) : null}
    {children}
  </View>
);

/** Wrapping row of chips that follows the reading direction (RTL-aware). */
export const ChipGroup = ({ children }: { children: React.ReactNode }) => (
  <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>{children}</View>
);
