import { OfflineShelf } from "../../studyPlans/local/OfflineShelf";
import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import {
  AppButton,
  AppEmptyState,
  AppErrorState,
  AppLoading,
} from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { spacing } from "../../../theme";
import { useStudyPlansQuery, useTodayPlanQuery } from "../../studyPlans/api/studyPlansQueries";
import { StudyPlanCard, TodaySummaryCard } from "../../studyPlans/components";
import { CharacterActionCard } from "../components/CharacterActionCard";
import { Conversation } from "../../conversation/Conversation";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Khota">;

export const KhotaScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const todayPlanQuery = useTodayPlanQuery();
  const studyPlansQuery = useStudyPlansQuery({ page_size: 2, ordering: "-created_at" });

  const latestPlans = studyPlansQuery.data?.results ?? [];
  const todayPlan = todayPlanQuery.data;
  const accentColor = colors.characters.khota;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={accentColor}
          description="أنا خُطى، أساعدك في تنظيم يومك الدراسي."
          imageSource={assets.characters.khota.pointing}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          statusTone="red"
          title="ابدأ من يومك الدراسي"
        />
        <OfflineShelf />
        <Conversation navigation={navigation} initial="khota" />

        <View style={{ gap: spacing.md }}>
          <FadeInView delay={0}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel="مهام اليوم"
              description="عرض المهام المجدولة لليوم الحالي."
              icon="today-outline"
              onPress={() => navigateTo(navigation, "TodayTasks")}
              title="اليوم"
            />
          </FadeInView>
          <FadeInView delay={60}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel="خطة الأسبوع"
              description="استعرض توزيع مهامك خلال هذا الأسبوع."
              icon="calendar-outline"
              onPress={() => navigateTo(navigation, "WeekPlan")}
              title="الأسبوع"
            />
          </FadeInView>
          <FadeInView delay={120}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel="خططي الدراسية"
              description="راجع خططك الحالية أو انتقل مباشرة إلى شاشة الإنشاء."
              icon="list-outline"
              onPress={() => navigateToTab(navigation, "Plans")}
              onSecondaryAction={() => navigateTo(navigation, "StudyPlanCreate")}
              secondaryActionLabel="إنشاء خطة"
              title="الخطط"
            />
          </FadeInView>
          <FadeInView delay={180}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel="اختيار من مكتبتي"
              description="حوّل مجلدًا دراسيًا كاملًا إلى خطة مذاكرة من شاشة المكتبة."
              icon="folder-open-outline"
              onPress={() => navigateToTab(navigation, "Library")}
              title="حوّل مجلدًا دراسيًا إلى خطة"
            />
          </FadeInView>
        </View>

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader title="ملخص سريع" />

          {todayPlanQuery.isLoading ? (
            <AppLoading label="جاري تحميل ملخص اليوم..." />
          ) : todayPlanQuery.isError ? (
            <AppErrorState
              compact
              description={todayPlanQuery.error.message}
              imageSource={assets.empty.apiError}
              onAction={() => void todayPlanQuery.refetch()}
              title="تعذر تحميل خطة اليوم"
            />
          ) : todayPlan && todayPlan.tasks.length > 0 ? (
            <TodaySummaryCard summary={todayPlan.summary} />
          ) : (
            <AppEmptyState
              compact
              actionLabel="إنشاء خطة"
              description="لا توجد مهام اليوم بعد. أنشئ خطة ليبدأ خُطى بترتيب يومك."
              imageSource={assets.empty.todayTasks}
              onAction={() => navigateTo(navigation, "StudyPlanCreate")}
              title="لا توجد مهام اليوم"
            />
          )}
        </View>

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader
            action={
              <AppButton
                onPress={() => navigateToTab(navigation, "Plans")}
                size="sm"
                title="عرض الكل"
                variant="ghost"
              />
            }
            title="أحدث الخطط"
          />

          {studyPlansQuery.isLoading ? (
            <AppLoading label="جاري تحميل الخطط..." />
          ) : studyPlansQuery.isError ? (
            <AppErrorState
              compact
              description={studyPlansQuery.error.message}
              imageSource={assets.empty.apiError}
              onAction={() => void studyPlansQuery.refetch()}
              title="تعذر تحميل الخطط"
            />
          ) : latestPlans.length > 0 ? (
            <View style={{ gap: spacing.md }}>
              {latestPlans.map((plan, index) => (
                <FadeInView key={plan.id} delay={index * 60}>
                  <StudyPlanCard
                    onPress={() => navigateTo(navigation, "StudyPlanDetails", { planId: plan.id })}
                    plan={plan}
                  />
                </FadeInView>
              ))}
            </View>
          ) : (
            <AppEmptyState
              compact
              actionLabel="إنشاء خطة"
              description="ابدأ بخطة واحدة لمادة مختارة لتظهر هنا."
              imageSource={assets.empty.studyPlans}
              onAction={() => navigateTo(navigation, "StudyPlanCreate")}
              title="لا توجد خطط دراسية بعد"
            />
          )}
        </View>
      </View>
    </AppShell>
  );
};
