import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import { CharacterCard } from "../../../components/cards";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { availableCharacterDefinitions } from "../data/characters";

type Props = NativeStackScreenProps<AppStackParamList, "CharactersHub">;

export const CharactersHubScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description="افتح أي شخصية، ثم اختر مصدرًا أو مجموعة لمعرفة ما يتيحه الخادم لحسابك."
          title="شخصيات برّاق"
        />

        <View style={{ gap: spacing.md }}>
          {availableCharacterDefinitions.map((character, index) => (
            <FadeInView key={character.key} delay={index * 60} fromScale={0.985} fromY={10}>
              <CharacterCard
                color={colors.characters[character.key]}
                description={character.shortDescription}
                imageSource={character.thumbnail}
                name={character.name}
                onPress={() => navigation.navigate(character.route)}
                role={character.role}
              />
            </FadeInView>
          ))}
        </View>
      </View>
    </AppShell>
  );
};
