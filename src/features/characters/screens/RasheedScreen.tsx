import { ui , uiFormat } from "../../../config/language";
import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { useAuth } from "../../../hooks/useAuth";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { CharacterActionCard } from "../components/CharacterActionCard";
import { CharacterHeroCard } from "../components/CharacterHeroCard";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { navigateToTab } from "../../../navigation/navigateToTab";

type Props = NativeStackScreenProps<AppStackParamList, "Rasheed">;

const tips = [
  "ابدأ بمهمة صغيرة اليوم.",
  "اختر موادك لتحصل على خطط أدق.",
  "استخدم فاحص بعد كل جلسة مراجعة.",
] as const;

export const RasheedScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const { studentProfile, user } = useAuth();
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });

  const subjectCount = subjectsQuery.data?.count ?? subjectsQuery.data?.results.length ?? 0;
  const isProfileComplete = Boolean(studentProfile?.is_setup_completed);
  const accentColor = colors.characters.rasheed;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={accentColor}
          description={ui("أنا رشيد، أساعدك على فهم تقدمك الدراسي واختيار خطواتك التالية.")}
          imageSource={assets.characters.rasheed.advice}
          name={ui("رشيد")}
          role={ui("الإرشاد وتحسين التجربة")}
          statusLabel={ui("إرشاد وتوصيات")}
          statusTone="green"
          title={uiFormat("مرحبًا {0}", user?.full_name?.trim().split(/\s+/)[0] ?? ui("بك"))}
        />

        <AppCard style={{ gap: spacing.md }} variant="muted">
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge
              icon={
                <AppIcon
                  color={isProfileComplete ? "semantic.success" : "semantic.warning"}
                  name={isProfileComplete ? "checkmark-circle-outline" : "time-outline"}
                  size={14}
                />
              }
              label={isProfileComplete ? ui("الملف مكتمل") : ui("الملف غير مكتمل")}
              tone={isProfileComplete ? "green" : "gold"}
            />
            <AppBadge
              icon={<AppIcon color="brand.blue" name="book-outline" size={14} />}
              label={uiFormat("{0} مواد", subjectCount)}
              tone="blue"
            />
          </View>
          <AppText color="text.secondary" variant="bodySmall">
            {studentProfile?.education_stage_name || ui("يمكنك إكمال ملفك الدراسي متى شئت، بدون تعطيل استخدام التطبيق.")}
          </AppText>
        </AppCard>

        <View style={{ gap: spacing.md }}>
          <FadeInView delay={0}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel={isProfileComplete ? ui("تعديل الملف الدراسي") : ui("أكمل ملفك الدراسي")}
              description={ui("أضف مرحلتك الدراسية وهدفك لتظهر الخطط والاقتراحات بشكل أوضح.")}
              icon="person-circle-outline"
              onPress={() => navigateTo(navigation, "ProfileSetup")}
              title={ui("الملف الدراسي")}
            />
          </FadeInView>
          <FadeInView delay={60}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel={ui("اختر موادك")}
              description={ui("اختيار المواد ينعكس مباشرة على الخطط والاختبارات المتاحة لك.")}
              icon="book-outline"
              onPress={() => navigateTo(navigation, "SubjectsSelection")}
              title={ui("المواد")}
            />
          </FadeInView>
          <FadeInView delay={120}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel={ui("الملف الشخصي")}
              description={ui("راجع بيانات حسابك وانتقل إلى الإعدادات عند الحاجة.")}
              icon="person-outline"
              onPress={() => navigateTo(navigation, "Profile")}
              onSecondaryAction={() => navigateToTab(navigation, "Account")}
              secondaryActionLabel={ui("الإعدادات")}
              title={ui("حسابك")}
            />
          </FadeInView>
          <FadeInView delay={180}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel={ui("فتح مكتبتي")}
              description={ui("نظّم مصادر المادة في مجلد، ثم اطلب من رشيد توصيات تساعدك على التقدم.")}
              icon="folder-open-outline"
              onPress={() => navigateToTab(navigation, "Library")}
              title={ui("نظّم مصادر مادة كاملة")}
            />
          </FadeInView>
        </View>

        {subjectsQuery.isLoading ? (
          <AppLoading label={ui("جاري تحميل المواد...")} />
        ) : subjectsQuery.isError ? (
          <AppErrorState
            compact
            description={subjectsQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void subjectsQuery.refetch()}
            title={ui("تعذر تحميل المواد")}
          />
        ) : null}

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <BaraqSectionHeader showThread={false} title={ui("اقتراحات رشيد")} />
          <AppText color="text.secondary" variant="bodySmall">{ui("اعرض الاقتراحات التي أنشأها الخادم لحسابك، ثم حدّد ما قرأته منها.")}</AppText>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.primary" name="bulb-outline" size={16} />}
            onPress={() => navigateTo(navigation, "Recommendations")}
            title={ui("عرض الاقتراحات")}
            variant="secondary"
          />
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <BaraqSectionHeader showThread={false} title={ui("نصائح رشيد")} />
          <View style={{ gap: spacing.sm }}>
            {tips.map((tip) => (
              <View
                key={tip}
                style={{ flexDirection: getDirectionalRow(), alignItems: "flex-start", gap: spacing.sm }}
              >
                <AppIcon color="brand.green" name="checkmark-circle-outline" size={16} />
                <AppText color="text.secondary" style={{ flex: 1 }} variant="bodySmall">
                  {tip}
                </AppText>
              </View>
            ))}
          </View>
          <AppButton
            fullWidth
            onPress={() => navigateToTab(navigation, "Home")}
            size="sm"
            title={ui("العودة إلى الرئيسية")}
            variant="secondary"
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
