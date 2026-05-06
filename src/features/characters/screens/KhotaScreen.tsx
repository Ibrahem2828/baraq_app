import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useStudyPlansQuery, useTodayPlanQuery } from "../../studyPlans/api/studyPlansQueries";
import { StudyPlanCard, TodaySummaryCard } from "../../studyPlans/components";
import { CharacterActionCard } from "../components/CharacterActionCard";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Khota">;

export const KhotaScreen = ({ navigation }: Props) => {
  const todayPlanQuery = useTodayPlanQuery();
  const studyPlansQuery = useStudyPlansQuery({ page_size: 2, ordering: "-created_at" });

  const latestPlans = studyPlansQuery.data?.results ?? [];
  const todayPlan = todayPlanQuery.data;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#C92A35"
          description="أنا خُطى، أساعدك في تنظيم يومك الدراسي."
          imageSource={assets.characters.khota.pointing}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          title="ابدأ من يومك الدراسي"
        />

        <View style={{ gap: spacing.md }}>
          <CharacterActionCard
            actionLabel="مهام اليوم"
            description="عرض المهام المجدولة لليوم الحالي."
            onPress={() => navigation.navigate("TodayTasks")}
            title="اليوم"
          />
          <CharacterActionCard
            actionLabel="خطة الأسبوع"
            description="استعرض توزيع مهامك خلال هذا الأسبوع."
            onPress={() => navigation.navigate("WeekPlan")}
            title="الأسبوع"
          />
          <CharacterActionCard
            actionLabel="خططي الدراسية"
            description="راجع خططك الحالية أو انتقل مباشرة إلى شاشة الإنشاء."
            onPress={() => navigation.navigate("StudyPlans")}
            onSecondaryAction={() => navigation.navigate("StudyPlanCreate")}
            secondaryActionLabel="إنشاء خطة"
            title="الخطط"
          />
          <CharacterActionCard
            actionLabel="اختيار مصدر"
            description="اختر كتابًا أو محاضرة محفوظة ليحاول خُطى إنشاء خطة مذاكرة منها."
            onPress={() => navigation.navigate("Sources")}
            onSecondaryAction={() => navigation.navigate("SourceUpload")}
            secondaryActionLabel="رفع مصدر"
            title="أنشئ خطة من مصادرك"
          />
        </View>

        <View style={{ gap: spacing.md }}>
          <AppText variant="title" weight="bold">
            ملخص سريع
          </AppText>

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
              onAction={() => navigation.navigate("StudyPlanCreate")}
              title="لا توجد مهام اليوم"
            />
          )}
        </View>

        <View style={{ gap: spacing.md }}>
          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
            }}
          >
            <AppText variant="title" weight="bold">
              أحدث الخطط
            </AppText>
            <AppButton
              onPress={() => navigation.navigate("StudyPlans")}
              size="sm"
              title="عرض الكل"
              variant="ghost"
            />
          </View>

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
              {latestPlans.map((plan) => (
                <StudyPlanCard
                  key={plan.id}
                  onPress={() => navigation.navigate("StudyPlanDetails", { planId: plan.id })}
                  plan={plan}
                />
              ))}
            </View>
          ) : (
            <AppEmptyState
              compact
              actionLabel="إنشاء خطة"
              description="ابدأ بخطة واحدة لمادة مختارة لتظهر هنا."
              imageSource={assets.empty.studyPlans}
              onAction={() => navigation.navigate("StudyPlanCreate")}
              title="لا توجد خطط دراسية بعد"
            />
          )}
        </View>
      </View>
    </AppShell>
  );
};
