import React from "react";
import { View } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppText } from "../../components/ui/AppText";

type BaraqToastProps = {
  message: string;
  tone?: "success" | "error" | "info";
};

export const BaraqToast = ({ message, tone = "info" }: BaraqToastProps) => {
  const { colors } = useAppTheme();
  const backgroundColor = tone === "success" ? colors.semantic.successLight : tone === "error" ? colors.semantic.errorLight : colors.semantic.infoLight;
  const textColor = tone === "success" ? "semantic.success" : tone === "error" ? "semantic.error" : "semantic.info";
  return <View accessibilityLiveRegion="polite" style={{ backgroundColor, borderRadius: radius.lg, padding: spacing.md }}><AppText color={textColor} variant="bodySmall">{message}</AppText></View>;
};