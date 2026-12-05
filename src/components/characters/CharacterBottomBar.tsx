import React from "react";
import { Image, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { PressableScale } from "../animated";
import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import type { AppStackParamList } from "../../navigation/types";
import { radius, spacing, withOpacity } from "../../theme";
import { AppText } from "../ui";
import {
  availableCharacterDefinitions,
  characterRouteByAppRoute,
} from "../../features/characters/data/characters";

export const CHARACTER_BOTTOM_BAR_HEIGHT = 96;

export const CharacterBottomBar = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const route = useRoute();
  const { colors } = useAppTheme();
  const activeCharacterKey =
    characterRouteByAppRoute[route.name as keyof AppStackParamList] ?? null;

  const activeBackgroundMap = {
    khota: withOpacity(colors.characters.khota, 18),
    fahes: withOpacity(colors.characters.fahes, 18),
    kholasa: withOpacity(colors.characters.kholasa, 18),
    rasheed: withOpacity(colors.characters.rasheed, 18),
    sada: withOpacity(colors.characters.sada, 18),
  } as const;

  return (
    <View
      style={{
        minHeight: CHARACTER_BOTTOM_BAR_HEIGHT,
        borderRadius: radius["2xl"],
        borderWidth: 1,
        borderColor: colors.surface.border,
        backgroundColor: colors.surface.overlay,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        flexDirection: getDirectionalRow(),
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.xs,
      }}
    >
      {availableCharacterDefinitions.map((character) => {
        const isActive = activeCharacterKey === character.key;
        const accentColor = colors.characters[character.key];

        return (
          <PressableScale
            accessibilityLabel={`الانتقال إلى ${character.name}`}
            accessibilityRole="button"
            key={character.key}
            onPress={() => navigation.navigate(character.route)}
            scaleTo={isActive ? 0.99 : 0.97}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              gap: spacing.xs,
              borderRadius: radius.xl,
              paddingHorizontal: spacing.xs,
              paddingVertical: spacing.sm,
              backgroundColor: isActive ? activeBackgroundMap[character.key] : "transparent",
              opacity: pressed ? 0.92 : 1,
            })}
          >
            <View style={{ alignItems: "center", gap: 2 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: radius.full,
                  overflow: "hidden",
                  borderWidth: isActive ? 2 : 1,
                  borderColor: isActive ? accentColor : colors.surface.border,
                  backgroundColor: colors.surface.card,
                }}
              >
                <Image
                  resizeMode="cover"
                  source={character.thumbnail}
                  style={{ width: 44, height: 44 }}
                />
              </View>
            </View>
            <AppText
              align="center"
              color={isActive ? accentColor : "text.secondary"}
              style={{ fontSize: 11, lineHeight: 14 }}
              weight={isActive ? "bold" : "medium"}
            >
              {character.name}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
};
