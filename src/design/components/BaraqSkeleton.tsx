import React from "react";
import { type DimensionValue, type StyleProp, View, type ViewStyle } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius } from "../../theme";

type BaraqSkeletonProps = {
  height?: number;
  style?: StyleProp<ViewStyle>;
  width?: DimensionValue;
};

export const BaraqSkeleton = ({ height = 14, style, width = "100%" }: BaraqSkeletonProps) => {
  const { colors } = useAppTheme();
  return <View accessibilityElementsHidden importantForAccessibility="no" style={[{ backgroundColor: colors.surface.muted, borderRadius: radius.sm, height, width }, style]} />;
};