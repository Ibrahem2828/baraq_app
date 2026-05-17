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

type Props = NativeStackScreenProps<AppStackParamList, "Kholasa">;

export const KholasaScreen = ({ navigation }: Props) => (
  <AppShell backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <CharacterHeroCard
        accentColor="#EF6AA5"
        description="واجهة تعريفية فقط في هذه المرحلة."
        imageSource={assets.characters.kholasa.reading}
        name="خلاصة"
        role="التلخيص والمراجعة السريعة"
        statusLabel="قريبًا"
        title="خلاصة غير متوفرة حاليًا"
      />

      <CharacterUnavailableNotice
        actionLabel="العودة للرئيسية"
        description="قريبًا سأساعدك في تلخيص الدروس والمراجعة السريعة."
        imageSource={assets.characters.kholasa.empty}
        onAction={() => navigation.navigate("Home")}
        title="خلاصة قريبًا"
      />

      <AppCard style={{ gap: spacing.md }} variant="muted">
        <AppText variant="title" weight="bold">
          تلخيص المصادر قريبًا
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          تلخيص المصادر قريبًا. يمكنك تنظيم مصادر الدراسة من المكتبة الآن.
        </AppText>
        <AppButton
          fullWidth
          onPress={() => navigation.navigate("Sources")}
          title="فتح مكتبتي"
          variant="secondary"
        />
      </AppCard>
    </View>
  </AppShell>
);
