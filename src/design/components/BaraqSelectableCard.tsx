import React from "react";
import { type PressableProps, type StyleProp, View, type ViewStyle } from "react-native";

import { AppCard } from "../../components/ui/AppCard";
import { BaraqGoldThread } from "../motion/BaraqGoldThread";
import { spacing } from "../../theme";

type BaraqSelectableCardProps = {
  accessibilityLabel?: string;
  children: React.ReactNode;
  disabled?: boolean;
  onPress?: PressableProps["onPress"];
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const BaraqSelectableCard = ({
  accessibilityLabel,
  children,
  disabled = false,
  onPress,
  selected = false,
  style,
}: BaraqSelectableCardProps) => (
  <AppCard
    onPress={disabled ? undefined : onPress}
    style={[{ gap: spacing.sm, opacity: disabled ? 0.6 : 1 }, style]}
    variant={selected ? "outline" : "default"}
  >
    <View accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled, selected }}>
      {children}
    </View>
    <BaraqGoldThread active={selected} disabled={disabled} variant="selection" />
  </AppCard>
);