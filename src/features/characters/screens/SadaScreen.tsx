import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../components/CharacterHeroCard";
import { CharacterUnavailableNotice } from "../components/CharacterUnavailableNotice";

type Props = NativeStackScreenProps<AppStackParamList, "Sada">;

export const SadaScreen = ({ navigation }: Props) => (
  <AppShell backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <CharacterHeroCard
        accentColor="#7B3FF2"
        description="واجهة تعريفية فقط في هذه المرحلة."
        imageSource={assets.characters.sada.voice}
        name="صدى"
        role="الصوت والمحادثة"
        statusLabel="قريبًا"
        title="صدى غير متوفر حاليًا"
      />

      <CharacterUnavailableNotice
        actionLabel="العودة للرئيسية"
        description="قريبًا سأساعدك بالصوت والمحادثة."
        imageSource={assets.characters.sada.noConnection}
        onAction={() => navigation.navigate("Home")}
        title="صدى قريبًا"
      />

      <AppCard style={{ gap: spacing.md }} variant="muted">
        <AppText variant="title" weight="bold">
          المحاضرات الصوتية قريبًا
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          يمكنك رفع مصدر صوتي الآن وحفظه في مصادرك، لكن صدى غير متوفر حاليًا.
        </AppText>
        <AppButton
          fullWidth
          onPress={() => navigation.navigate("SourceUpload")}
          title="رفع مصدر صوتي"
          variant="secondary"
        />
      </AppCard>
    </View>
  </AppShell>
);
