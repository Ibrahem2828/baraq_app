import React from "react";
import { View } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { spacing } from "../../theme";
import { AppChip, AppText } from "../ui";

type Props<T extends string> = {
  label: string;
  options: { label: string; value: T }[];
  isSelected: (value: T) => boolean;
  onPress: (value: T) => void;
};

/** A labelled row of chips. Single or multi select is decided by the caller's isSelected/onPress. */
export const ChipChoiceField = <T extends string>({ isSelected, label, onPress, options }: Props<T>) => (
  <View style={{ gap: spacing.sm }}>
    <AppText variant="label" weight="medium">
      {label}
    </AppText>
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
      {options.map((option) => (
        <AppChip
          key={option.value}
          label={option.label}
          onPress={() => onPress(option.value)}
          selected={isSelected(option.value)}
        />
      ))}
    </View>
  </View>
);
