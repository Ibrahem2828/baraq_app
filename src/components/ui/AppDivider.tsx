import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { resolveColor } from "../../theme";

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
}: AppDividerProps) => (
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
