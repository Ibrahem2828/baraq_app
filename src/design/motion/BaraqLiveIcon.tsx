import React, { useEffect, useState } from "react";
import { AppState, type AppStateStatus, type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, cancelAnimation } from "react-native-reanimated";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius } from "../../theme";
import { motionDurations } from "../../theme/motion";
import { AppText } from "../../components/ui/AppText";
import { useReducedMotion } from "./useReducedMotion";

export type BaraqLiveIconState = "idle" | "processing" | "success" | "empty" | "error";

type BaraqLiveIconProps = {
  label?: string;
  state?: BaraqLiveIconState;
  style?: StyleProp<ViewStyle>;
};

const visual: Record<BaraqLiveIconState, { glyph: string; color: "brand.primary" | "brand.gold" | "semantic.error" | "text.muted" }> = {
  idle: { glyph: "✦", color: "brand.primary" },
  processing: { glyph: "✦", color: "brand.primary" },
  success: { glyph: "✓", color: "brand.gold" },
  empty: { glyph: "·", color: "text.muted" },
  error: { glyph: "!", color: "semantic.error" },
};

export const BaraqLiveIcon = ({ label, state = "idle", style }: BaraqLiveIconProps) => {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);
  const scale = useSharedValue(1);
  const item = visual[state];

  useEffect(() => {
    const subscription = AppState.addEventListener("change", setAppState);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    cancelAnimation(scale);
    if (state === "processing" && !reducedMotion && appState === "active") {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.07, { duration: motionDurations.slow }),
          withTiming(1, { duration: motionDurations.slow }),
        ),
        -1,
        false,
      );
      return;
    }
    scale.value = withTiming(1, { duration: reducedMotion ? 0 : motionDurations.fast });
  }, [appState, reducedMotion, scale, state]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View
      accessibilityLabel={label}
      accessibilityRole={label ? "image" : undefined}
      style={[
        {
          alignItems: "center",
          backgroundColor: colors.surface.muted,
          borderRadius: radius.full,
          height: 40,
          justifyContent: "center",
          width: 40,
        },
        animatedStyle,
        style,
      ]}
    >
      <View pointerEvents="none"><AppText color={item.color} variant="title" weight="bold">{item.glyph}</AppText></View>
    </Animated.View>
  );
};