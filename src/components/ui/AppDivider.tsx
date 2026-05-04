import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";

type AppDividerProps = {
  color?: string;
  inset?: number;
  vertical?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const AppDivider = ({
  color = "surface.border",
  inset = 0,
  style,
  vertical = false,
}: AppDividerProps) => {
  const { resolveColor } = useAppTheme();

  return (
    <View
      style={[
        vertical
          ? {
              width: 1,
              alignSelf: "stretch",
              marginVertical: inset,
            }
          : {
              height: 1,
              width: "100%",
              marginHorizontal: inset,
            },
        {
          backgroundColor: resolveColor(color),
        },
        style,
      ]}
    />
  );
};
