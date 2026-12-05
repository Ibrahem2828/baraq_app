import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { StyleProp, TextStyle } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";

export type AppIconName = React.ComponentProps<typeof Ionicons>["name"];

type AppIconProps = {
  name: AppIconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
};

/** Single entry point for icons across the app — wraps Ionicons and resolves theme color tokens. */
export const AppIcon = ({ color = "text.primary", name, size = 20, style }: AppIconProps) => {
  const { resolveColor } = useAppTheme();

  return <Ionicons color={resolveColor(color)} name={name} size={size} style={style} />;
};
