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
import { navigateToTab } from "../../../navigation/navigateToTab";

type Props = NativeStackScreenProps<AppStackParamList, "Kholasa">;

export const KholasaScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const accentColor = colors.characters.kholasa;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={accentColor}
          description="تلخّص المحتوى المدعوم بعد التحقق من صلاحيات المصدر وحصتك من الخادم."
          imageSource={assets.characters.kholasa.reading}
          name="خلاصة"
          role="التلخيص والمراجعة السريعة"
          statusLabel="بحسب المصدر"
          title="لخّص مصدرًا من مكتبتك"
        />

        <AppCard style={{ gap: spacing.md }} variant="muted">
          <BaraqSectionHeader showThread={false} title="ابدأ من المكتبة" />
          <AppText color="text.secondary" variant="bodySmall">
            عند فتح مصدر أو مجموعة، يعرض التطبيق الشخصيات المتاحة والسبب إن لم تكن خدمة التلخيص متاحة.
          </AppText>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.primary" name="folder-open-outline" size={16} />}
            onPress={() => navigateToTab(navigation, "Library")}
            title="اختيار مصدر"
            variant="secondary"
          />
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <BaraqSectionHeader showThread={false} title="ملخصاتي السابقة" />
          <AppText color="text.secondary" variant="bodySmall">
            اعرض الملخصات التي أنشأها الخادم، بما فيها النقاط الأساسية وأسئلة المراجعة.
          </AppText>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="document-text-outline" size={16} />}
            onPress={() => navigation.navigate("Summaries")}
            title="عرض الملخصات"
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
