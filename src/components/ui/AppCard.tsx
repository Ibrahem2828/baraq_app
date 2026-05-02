import React from "react";
import { Pressable, PressableProps, StyleProp, View, ViewStyle } from "react-native";

import { radius, shadows, spacing, colors } from "../../theme";

type AppCardVariant = "default" | "elevated" | "outline" | "muted";

type AppCardProps = {
  children: React.ReactNode;
  variant?: AppCardVariant;
  padding?: boolean | number;
  style?: StyleProp<ViewStyle>;
  onPress?: PressableProps["onPress"];
};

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

export const AppCard = ({
  children,
  onPress,
  padding = true,
  style,
  variant = "default",
}: AppCardProps) => {
  const contentPadding =
    typeof padding === "number" ? padding : padding ? spacing.xl : spacing.none;

  const cardStyle: ViewStyle = {
    borderRadius: radius.xl,
    padding: contentPadding,
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          variantStyles[variant],
          cardStyle,
          { opacity: pressed ? 0.9 : 1 },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[variantStyles[variant], cardStyle, style]}>{children}</View>;
};
