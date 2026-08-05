import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Kholasa">;

export const KholasaScreen = ({ navigation }: Props) => (
  <AppShell backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <CharacterHeroCard
        accentColor="#EF6AA5"
        description="تلخّص المحتوى المدعوم بعد التحقق من صلاحيات المصدر وحصتك من الخادم."
        imageSource={assets.characters.kholasa.reading}
        name="خلاصة"
        role="التلخيص والمراجعة السريعة"
        statusLabel="بحسب المصدر"
        title="لخّص مصدرًا من مكتبتك"
      />

      <AppCard style={{ gap: spacing.md }} variant="muted">
        <AppText variant="title" weight="bold">ابدأ من المكتبة</AppText>
        <AppText color="text.secondary" variant="bodySmall">
          عند فتح مصدر أو مجموعة، يعرض التطبيق الشخصيات المتاحة والسبب إن لم تكن خدمة التلخيص متاحة.
        </AppText>
        <AppButton fullWidth onPress={() => navigation.navigate("Sources")} title="اختيار مصدر" variant="secondary" />
      </AppCard>

      <AppCard style={{ gap: spacing.md }} variant="elevated">
        <AppText variant="title" weight="bold">ملخصاتي السابقة</AppText>
        <AppText color="text.secondary" variant="bodySmall">
          اعرض الملخصات التي أنشأها الخادم، بما فيها النقاط الأساسية وأسئلة المراجعة.
        </AppText>
        <AppButton fullWidth onPress={() => navigation.navigate("Summaries")} title="عرض الملخصات" />
      </AppCard>
    </View>
  </AppShell>
);