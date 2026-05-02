import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { colors } from "../../theme";
import { AppText } from "../ui";

type GemClusterProps = {
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const gemPalette = [
  colors.characters.khota,
  colors.characters.fahes,
  colors.characters.kholasa,
  colors.characters.rasheed,
  colors.characters.sada,
] as const;

export const GemCluster = ({ size = 88, style }: GemClusterProps) => {
  const gemSize = Math.max(10, Math.round(size * 0.2));
  const orbit = Math.round(size * 0.34);
  const centerSize = Math.round(size * 0.36);

  const positions = [
    { top: 0, left: size / 2 - gemSize / 2 },
    { top: size * 0.24, right: 0 },
    { bottom: size * 0.08, right: size * 0.12 },
    { bottom: size * 0.08, left: size * 0.12 },
    { top: size * 0.24, left: 0 },
  ] as const;

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      {gemPalette.map((tone, index) => (
        <View
          key={`${tone}-${index}`}
          style={[
            {
              position: "absolute",
              width: gemSize,
              height: gemSize,
              borderRadius: Math.round(gemSize * 0.34),
              backgroundColor: tone,
              transform: [{ rotate: "45deg" }],
              shadowColor: tone,
              shadowOpacity: 0.18,
              shadowRadius: 8,
              shadowOffset: {
                width: 0,
                height: 4,
              },
              elevation: 2,
            },
            positions[index],
          ]}
        />
      ))}

      <View
        style={{
          width: centerSize,
          height: centerSize,
          borderRadius: Math.round(centerSize / 2),
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.brand.gold,
          shadowColor: colors.brand.gold,
          shadowOpacity: 0.26,
          shadowRadius: 18,
          shadowOffset: {
            width: 0,
            height: 6,
          },
          elevation: 5,
        }}
      >
        <AppText
          color="neutral.white"
          style={{ marginTop: -2 }}
          variant={size > 72 ? "h2" : "title"}
          weight="bold"
        >
          ✦
        </AppText>
      </View>
    </View>
  );
};
