import React from "react";
import { Image, ImageSourcePropType, StyleProp, View, ViewStyle } from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius } from "../../theme";
import { AppText } from "./AppText";

type AppAvatarProps = {
  source?: ImageSourcePropType;
  label?: string;
  size?: number;
  backgroundColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
};

export const AppAvatar = ({
  backgroundColor = "brand.primary",
  label = "ب",
  size = 48,
  source,
  style,
  textColor = "text.inverse",
}: AppAvatarProps) => {
  const { resolveColor } = useAppTheme();
  const initial = label.trim().charAt(0) || "ب";

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: Math.min(radius.full, size / 2),
          backgroundColor: resolveColor(backgroundColor),
          overflow: "hidden",
        },
        style,
      ]}
    >
      {source ? (
        <Image source={source} style={{ width: size, height: size }} />
      ) : (
        <AppText color={textColor} variant={size >= 56 ? "title" : "body"} weight="bold">
          {initial}
        </AppText>
      )}
    </View>
  );
};
