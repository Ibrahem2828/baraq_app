import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { spacing } from "../../theme";

type ContentContainerProps = {
  children: React.ReactNode;
  padding?: boolean;
  gap?: number;
  style?: StyleProp<ViewStyle>;
};

export const ContentContainer = ({
  children,
  gap = spacing.lg,
  padding = false,
  style,
}: ContentContainerProps) => (
  <View
    style={[
      {
        gap,
      },
      padding
        ? {
            paddingHorizontal: spacing.xl,
            paddingVertical: spacing.lg,
          }
        : null,
      style,
    ]}
  >
    {children}
  </View>
);
