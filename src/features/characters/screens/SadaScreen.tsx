import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Sada">;

export const SadaScreen = ({ navigation }: Props) => (
  <AppShell backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <CharacterHeroCard
        accentColor="#7B3FF2"
        description="تعمل مع المصادر الصوتية التي يحدد الخادم دعمها لحسابك."
        imageSource={assets.characters.sada.voice}
        name="صدى"
        role="الصوت والمحادثة"
        statusLabel="بحسب المصدر"
        title="ابدأ من مصدر صوتي"
      />

      <AppCard style={{ gap: spacing.md }} variant="muted">
        <AppText variant="title" weight="bold">اختر مصدرًا صوتيًا</AppText>
        <AppText color="text.secondary" variant="bodySmall">
          يعرض التطبيق إتاحة صدى وسبب عدم الإتاحة من استجابة القدرات الخاصة بالمصدر.
        </AppText>
        <AppButton fullWidth onPress={() => navigation.navigate("Sources")} title="اختيار مصدر صوتي" variant="secondary" />
      </AppCard>

      <AppCard style={{ gap: spacing.md }} variant="elevated">
        <AppText variant="title" weight="bold">تفريغاتي الصوتية</AppText>
        <AppText color="text.secondary" variant="bodySmall">
          استعرض النصوص التي أكملها الخادم وابحث داخل المقاطع أو انسخ النص عند الحاجة.
        </AppText>
        <AppButton fullWidth onPress={() => navigation.navigate("Transcriptions")} title="عرض التفريغات" />
      </AppCard>
    </View>
  </AppShell>
);