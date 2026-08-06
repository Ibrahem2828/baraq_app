import React, { useEffect } from "react";
import { type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius } from "../../theme";
import { motionDurations } from "../../theme/motion";
import { useReducedMotion } from "./useReducedMotion";

type BaraqGoldThreadVariant = "title" | "selection" | "progress" | "connector" | "success";

type BaraqGoldThreadProps = {
  active?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  variant?: BaraqGoldThreadVariant;
};

const variantDimensions: Record<BaraqGoldThreadVariant, { height: number; width: DimensionValue }> = {
  title: { height: 3, width: 42 },
  selection: { height: 2, width: "100%" },
  progress: { height: 3, width: "100%" },
  connector: { height: 2, width: 28 },
  success: { height: 3, width: 56 },
};

export const BaraqGoldThread = ({
  active = true,
  disabled = false,
  style,
  variant = "title",
}: BaraqGoldThreadProps) => {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const scaleX = useSharedValue(active && !disabled ? 1 : 0.15);
  const dimensions = variantDimensions[variant];

  useEffect(() => {
    scaleX.value = withTiming(active && !disabled ? 1 : 0.15, {
      duration: reducedMotion ? 0 : motionDurations.fast,
    });
  }, [active, disabled, reducedMotion, scaleX]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: scaleX.value }] }));
  const tone = disabled ? colors.surface.border : colors.brand.gold;

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        {
          alignSelf: "flex-start",
          backgroundColor: tone,
          borderRadius: radius.full,
          height: dimensions.height,
          opacity: disabled ? 0.65 : 1,
          width: dimensions.width,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};