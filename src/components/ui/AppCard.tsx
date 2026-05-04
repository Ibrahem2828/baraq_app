import React from "react";
import { PressableProps, StyleProp, View, ViewStyle } from "react-native";

import { PressableScale } from "../animated";
import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, shadows, spacing } from "../../theme";

type AppCardVariant = "default" | "elevated" | "outline" | "muted";

type AppCardProps = {
  children: React.ReactNode;
  variant?: AppCardVariant;
  padding?: boolean | number;
  style?: StyleProp<ViewStyle>;
  onPress?: PressableProps["onPress"];
};

export const AppCard = ({
  children,
  onPress,
  padding = true,
  style,
  variant = "default",
}: AppCardProps) => {
  const { colors } = useAppTheme();
  const contentPadding =
    typeof padding === "number" ? padding : padding ? spacing.xl : spacing.none;

  const variantStyles: Record<AppCardVariant, ViewStyle> = {
    default: {
      backgroundColor: colors.surface.card,
      borderColor: colors.surface.border,
      borderWidth: 1,
    },
    elevated: {
      backgroundColor: colors.surface.elevated,
      borderColor: colors.surface.border,
      borderWidth: 1,
      ...shadows.md,
    },
    outline: {
      backgroundColor: colors.surface.card,
      borderColor: colors.brand.primary,
      borderWidth: 1,
    },
    muted: {
      backgroundColor: colors.surface.muted,
      borderColor: colors.surface.border,
      borderWidth: 1,
    },
  };

  const cardStyle: ViewStyle = {
    borderRadius: radius.xl,
    padding: contentPadding,
  };

  if (onPress) {
    return (
      <PressableScale
        accessibilityRole="button"
        onPress={onPress}
        scaleTo={0.985}
        style={({ pressed }) => [
          variantStyles[variant],
          cardStyle,
          { opacity: pressed ? 0.96 : 1 },
          style,
        ]}
      >
        {children}
      </PressableScale>
    );
  }

  return <View style={[variantStyles[variant], cardStyle, style]}>{children}</View>;
};
