import React from "react";
import { StyleProp, ViewStyle } from "react-native";

import { PressableScale } from "../animated";
import { useAppTheme } from "../../hooks/useAppTheme";
import { controls, radius, spacing } from "../../theme";
import { AppText } from "./AppText";

type AppIconButtonVariant = "surface" | "outline" | "ghost" | "primary";
type AppIconButtonSize = "sm" | "md" | "lg";

type AppIconButtonProps = Omit<React.ComponentProps<typeof PressableScale>, "style" | "children"> & {
  icon?: React.ReactNode;
  label?: string;
  variant?: AppIconButtonVariant;
  size?: AppIconButtonSize;
  style?: StyleProp<ViewStyle>;
};

const sizeMap: Record<AppIconButtonSize, number> = {
  sm: 44,
  md: 44,
  lg: 52,
};

export const AppIconButton = ({
  icon,
  label,
  size = "md",
  style,
  variant = "surface",
  ...rest
}: AppIconButtonProps) => {
  const { colors } = useAppTheme();
  const dimension = sizeMap[size];
  const isPrimary = variant === "primary";
  const hitInset = Math.max(0, Math.ceil((controls.target - dimension) / 2));
  const hitSlop = hitInset > 0 ? { top: hitInset, bottom: hitInset, left: hitInset, right: hitInset } : undefined;

  const variantMap: Record<AppIconButtonVariant, ViewStyle> = {
    surface: {
      backgroundColor: colors.surface.card,
      borderColor: colors.surface.border,
      borderWidth: 1,
    },
    outline: {
      backgroundColor: "transparent",
      borderColor: colors.surface.border,
      borderWidth: 1,
    },
    ghost: {
      backgroundColor: "transparent",
      borderColor: "transparent",
      borderWidth: 1,
    },
    primary: {
      backgroundColor: colors.brand.primary,
      borderColor: colors.brand.primary,
      borderWidth: 1,
    },
  };

  return (
    <PressableScale
      accessibilityRole="button"
      hitSlop={hitSlop}
      scaleTo={0.96}
      {...rest}
      accessibilityLabel={rest.accessibilityLabel ?? label}
      style={({ pressed }) => [
        {
          width: dimension,
          height: dimension,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radius.full,
          padding: spacing.sm,
          opacity: pressed ? 0.88 : 1,
        },
        variantMap[variant],
        style,
      ]}
    >
      {icon ?? (
        <AppText color={isPrimary ? "text.inverse" : "text.primary"} variant="label" weight="bold">
          {label ?? "•"}
        </AppText>
      )}
    </PressableScale>
  );
};
