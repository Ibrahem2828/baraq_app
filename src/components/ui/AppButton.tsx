import React from "react";
import {
  ActivityIndicator,
  PressableProps,
  StyleProp,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import { PressableScale } from "../animated";
import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { mixColors, radius, spacing } from "../../theme";
import { AppText } from "./AppText";

type AppButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type AppButtonSize = "sm" | "md" | "lg";

type AppButtonProps = Omit<PressableProps, "style"> & {
  title: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

type ButtonVariantStyles = {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  pressedBackgroundColor: string;
};

const sizeStyles: Record<AppButtonSize, ViewStyle> = {
  sm: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  md: {
    minHeight: 50,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  lg: {
    minHeight: 56,
    paddingHorizontal: spacing["2xl"],
    paddingVertical: spacing.lg,
  },
};

export const AppButton = ({
  disabled = false,
  fullWidth = false,
  leftIcon,
  loading = false,
  rightIcon,
  size = "md",
  style,
  textStyle,
  title,
  variant = "primary",
  ...rest
}: AppButtonProps) => {
  const { colors, resolveColor } = useAppTheme();

  const variantStyles: Record<AppButtonVariant, ButtonVariantStyles> = {
    primary: {
      backgroundColor: colors.brand.primary,
      borderColor: colors.brand.primary,
      textColor: colors.text.inverse,
      pressedBackgroundColor: colors.neutral.gray800,
    },
    secondary: {
      backgroundColor: colors.surface.card,
      borderColor: colors.surface.border,
      textColor: colors.text.primary,
      pressedBackgroundColor: colors.surface.muted,
    },
    outline: {
      backgroundColor: "transparent",
      borderColor: colors.brand.primary,
      textColor: colors.brand.primary,
      pressedBackgroundColor: colors.surface.muted,
    },
    ghost: {
      backgroundColor: "transparent",
      borderColor: "transparent",
      textColor: colors.brand.primary,
      pressedBackgroundColor: colors.surface.muted,
    },
    danger: {
      backgroundColor: colors.brand.red,
      borderColor: colors.brand.red,
      textColor: colors.text.inverse,
      pressedBackgroundColor: mixColors(colors.brand.red, "#000000", 0.18),
    },
  };

  const palette = variantStyles[variant];

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={rest.accessibilityLabel ?? title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      scaleTo={0.985}
      {...rest}
      style={({ pressed }) => [
        {
          width: fullWidth ? "100%" : undefined,
          borderRadius: radius.lg,
          borderWidth: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: disabled
            ? colors.surface.muted
            : pressed
              ? palette.pressedBackgroundColor
              : palette.backgroundColor,
          borderColor: disabled ? colors.surface.border : palette.borderColor,
          opacity: disabled ? 0.72 : 1,
        },
        sizeStyles[size],
        style,
      ]}
    >
      <View
        style={{
          alignSelf: "stretch",
          flexDirection: getDirectionalRow(),
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.sm,
        }}
      >
        {loading ? <ActivityIndicator color={resolveColor(palette.textColor)} size="small" /> : leftIcon}
        <AppText
          color={disabled ? colors.text.disabled : palette.textColor}
          style={[{ flexShrink: 1, textAlign: "center" }, textStyle]}
          variant="button"
          weight="semiBold"
        >
          {title}
        </AppText>
        {!loading ? rightIcon : null}
      </View>
    </PressableScale>
  );
};
