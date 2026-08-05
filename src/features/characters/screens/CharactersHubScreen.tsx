import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppCard, AppText } from "../../../components/ui";
import { CharacterCard } from "../../../components/cards";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { characterDefinitions } from "../data/characters";

type Props = NativeStackScreenProps<AppStackParamList, "CharactersHub">;

export const CharactersHubScreen = ({ navigation }: Props) => (
  <AppShell backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">
          شخصيات برّاق
        </AppText>
        <AppText color="text.secondary" variant="body">
          افتح أي شخصية، ثم اختر مصدرًا أو مجموعة لمعرفة ما يتيحه الخادم لحسابك.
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
            <AppText color="text.secondary" variant="bodySmall">
              {character.shortDescription}
            </AppText>
          </AppCard>
        ))}
      </View>
    </View>
  </AppShell>
);
