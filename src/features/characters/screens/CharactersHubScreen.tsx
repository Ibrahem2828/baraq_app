import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppBadge, AppCard, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterCard } from "../../../components/cards";
import {
  characterDefinitions,
  characterStatusLabel,
} from "../data/characters";

type Props = NativeStackScreenProps<AppStackParamList, "CharactersHub">;

const badgeToneByAvailability = {
  available: "green",
  partial: "gold",
  soon: "purple",
} as const;

export const CharactersHubScreen = ({ navigation }: Props) => (
  <AppShell backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">
          شخصيات برّاق
        </AppText>
        <AppText color="text.secondary" variant="body">
          لكل شخصية دور واضح في التجربة الحالية. المتاح الآن مرتبط فقط بالوظائف الموجودة أصلًا في التطبيق.
        </AppText>
      </View>

      <View style={{ gap: spacing.md }}>
        {characterDefinitions.map((character) => (
          <AppCard
            key={character.key}
            onPress={() => navigation.navigate(character.route)}
            style={{ gap: spacing.md }}
            variant="elevated"
          >
            <CharacterCard
              color={character.accentColor}
              imageSource={character.thumbnail}
              name={character.name}
              role={character.role}
            />
            <View style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
                <AppBadge
                  label={characterStatusLabel[character.availability]}
                  tone={badgeToneByAvailability[character.availability]}
                />
              </View>
              <AppText color="text.secondary" variant="bodySmall">
                {character.shortDescription}
              </AppText>
            </View>
          </AppCard>
        ))}
      </View>
    </View>
  </AppShell>
);
