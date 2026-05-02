import React from "react";
import { ActivityIndicator, ActivityIndicatorProps, StyleProp, View, ViewStyle } from "react-native";

import { colors, spacing } from "../../theme";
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
}: AppLoadingProps) => (
  <View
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
);
