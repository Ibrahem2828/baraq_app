import { ui , uiFormat } from "../../../config/language";
import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { spacing } from "../../../theme";
import { useReviewSession } from "../../summaries/reviewSession";
import { Conversation } from "../../conversation/Conversation";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Kholasa">;

export const KholasaScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const { saved } = useReviewSession();
  const rescue = saved.filter(item => item.mark === "difficult");
  const summaries = Array.from(new Set(rescue.map(item => item.summaryId)));
  const accentColor = colors.characters.kholasa;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={accentColor}
          description={ui("تلخّص المحتوى المدعوم بعد التحقق من صلاحيات المصدر وحصتك من الخادم.")}
          imageSource={assets.characters.kholasa.reading}
          name={ui("خلاصة")}
          role={ui("التلخيص والمراجعة السريعة")}
          statusLabel={ui("بحسب المصدر")}
          statusTone="pink"
          title={ui("لخّص مصدرًا من مكتبتك")}
        />
        <Conversation navigation={navigation} initial="kholasa" />

        <AppCard style={{ gap: spacing.md }} variant="muted">
          <BaraqSectionHeader showThread={false} title={ui("إنقاذ الامتحان")} />
          <AppText>{ui("البطاقات الصعبة في هذه الجلسة ·")}{" "}{rescue.length}</AppText>
          {summaries.map(summaryId => {
            const entries = rescue.filter(item => item.summaryId === summaryId);
            return <AppButton key={summaryId} variant="secondary"
              title={uiFormat("ملخّص {0} · {1} بطاقات", summaryId, entries.length)}
              onPress={() => navigateTo(navigation, "SummaryDetails", {
                summaryId, jobId: entries.find(item => item.jobId)?.jobId, rescue: true,
              })} />;
          })}
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <BaraqSectionHeader showThread={false} title={ui("ملخصاتي السابقة")} />
          <AppText color="text.secondary" variant="bodySmall">{ui("اعرض الملخصات التي أنشأها الخادم، بما فيها النقاط الأساسية وأسئلة المراجعة.")}</AppText>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="document-text-outline" size={16} />}
            onPress={() => navigateToTab(navigation, "Summaries")}
            title={ui("عرض الملخصات")}
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
