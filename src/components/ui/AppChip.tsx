import React from "react";
import { PressableProps, StyleProp, ViewStyle } from "react-native";

import { PressableScale } from "../animated";
import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { controls, radius, spacing } from "../../theme";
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
  disabled,
  accessibilityState,
  style,
  ...rest
}: AppChipProps) => {
  const { colors } = useAppTheme();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ ...accessibilityState, selected, disabled: disabled ?? accessibilityState?.disabled }}
      disabled={disabled}
      scaleTo={selected ? 0.99 : 0.985}
      {...rest}
      style={({ pressed }) => [
        {
          alignSelf: "flex-start",
          flexDirection: getDirectionalRow(),
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.sm,
          borderRadius: radius.full,
          minHeight: controls.target,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm,
          borderWidth: 1,
          borderColor: selected ? colors.brand.primary : colors.surface.border,
          backgroundColor: selected ? colors.surface.muted : colors.surface.card,
          opacity: pressed ? 0.92 : 1,
        },
        style,
      ]}
    >
      {leftIcon}
      <AppText color={selected ? "brand.primary" : "text.secondary"} variant="label" weight="medium">
        {label}
      </AppText>
      {rightIcon}
    </PressableScale>
  );
};
