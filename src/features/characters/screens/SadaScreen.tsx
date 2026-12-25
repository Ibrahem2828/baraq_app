import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../components/CharacterHeroCard";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { navigateToTab } from "../../../navigation/navigateToTab";

type Props = NativeStackScreenProps<AppStackParamList, "Sada">;

export const SadaScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const accentColor = colors.characters.sada;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={accentColor}
          description="تعمل مع المصادر الصوتية التي يحدد الخادم دعمها لحسابك."
          imageSource={assets.characters.sada.voice}
          name="صدى"
          role="الصوت والمحادثة"
          statusLabel="بحسب المصدر"
          statusTone="purple"
          title="ابدأ من مصدر صوتي"
        />

        <AppCard style={{ gap: spacing.md }} variant="muted">
          <BaraqSectionHeader showThread={false} title="اختر مصدرًا صوتيًا" />
          <AppText color="text.secondary" variant="bodySmall">
            يعرض التطبيق إتاحة صدى وسبب عدم الإتاحة من استجابة القدرات الخاصة بالمصدر.
          </AppText>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.primary" name="musical-notes-outline" size={16} />}
            onPress={() => navigateToTab(navigation, "Library")}
            title="اختيار مصدر صوتي"
            variant="secondary"
          />
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <BaraqSectionHeader showThread={false} title="تفريغاتي الصوتية" />
          <AppText color="text.secondary" variant="bodySmall">
            استعرض النصوص التي أكملها الخادم وابحث داخل المقاطع أو انسخ النص عند الحاجة.
          </AppText>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="chatbubble-ellipses-outline" size={16} />}
            onPress={() => navigateTo(navigation, "Transcriptions")}
            title="عرض التفريغات"
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
