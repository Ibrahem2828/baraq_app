import React from "react";
import { Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { colors, radius, spacing } from "../../theme";
import { AppText } from "./AppText";

type AppChipProps = Omit<PressableProps, "style"> & {
  label: string;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

export const AppChip = ({
  label,
  leftIcon,
  rightIcon,
  selected = false,
  style,
  ...rest
}: AppChipProps) => (
  <Pressable
    accessibilityRole="button"
    {...rest}
    style={({ pressed }) => [
      {
        alignSelf: "flex-start",
        flexDirection: getDirectionalRow(),
        alignItems: "center",
        gap: spacing.sm,
        borderRadius: radius.full,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderWidth: 1,
        borderColor: selected ? colors.brand.primary : colors.surface.border,
        backgroundColor: selected ? colors.neutral.gray100 : colors.surface.card,
        opacity: pressed ? 0.88 : 1,
      },
      style,
    ]}
  >
    {leftIcon}
    <AppText color={selected ? "brand.primary" : "text.secondary"} variant="label" weight="medium">
      {label}
    </AppText>
    {rightIcon}
  </Pressable>
);
