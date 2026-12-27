import { ui } from "../../config/language";
import React from "react";
import { ActivityIndicator, ActivityIndicatorProps, StyleProp, View, ViewStyle } from "react-native";

import { BaraqAnimatedPresence } from "../../design/motion";
import { useAppTheme } from "../../hooks/useAppTheme";
import { spacing } from "../../theme";
import { AppText } from "./AppText";

type AppLoadingProps = {
  label?: string;
  size?: ActivityIndicatorProps["size"];
  style?: StyleProp<ViewStyle>;
};

export const AppLoading = ({
  label = "جارٍ التحميل...",
  size = "small",
  style,
}: AppLoadingProps) => {
  const { colors } = useAppTheme();

  return (
    // Short delay: loads that finish in a blink never flash a spinner.
    <BaraqAnimatedPresence delay={120}>
    <View
      accessibilityLabel={label || ui("جارٍ التحميل")}
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      style={[
        {
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.sm,
        },
        style,
      ]}
    >
      <ActivityIndicator color={colors.brand.primary} size={size} />
      {label ? <AppText color="text.secondary" variant="bodySmall">{label}</AppText> : null}
    </View>
    </BaraqAnimatedPresence>
  );
};
