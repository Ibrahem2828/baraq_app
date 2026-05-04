import dayjs from "dayjs";
import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatApiDate, formatDateRange } from "../../../utils/dates";
import { formatMinutes } from "../../../utils/formatters";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useWeekPlanQuery } from "../api/studyPlansQueries";
import { StudyTaskListItem } from "../components";

type Props = NativeStackScreenProps<AppStackParamList, "WeekPlan">;

export const WeekPlanScreen = ({ navigation }: Props) => {
  const [startDate, setStartDate] = useState<string | undefined>(undefined);
  const weekPlanQuery = useWeekPlanQuery(startDate);

  const shiftWeek = (direction: -1 | 1) => {
    const baseDate = dayjs(startDate ?? formatApiDate(dayjs()));
    setStartDate(formatApiDate(baseDate.add(direction * 7, "day")));
  };

  if (weekPlanQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل خطة الأسبوع..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (weekPlanQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={weekPlanQuery.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void weekPlanQuery.refetch()}
          title="فشل تحميل خطة الأسبوع"
        />
      </AppShell>
    );
  }

  const weekPlan = weekPlanQuery.data;

  if (!weekPlan || weekPlan.days.length === 0) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppEmptyState
          actionLabel="إنشاء خطة"
          description="لا توجد مهام أسبوعية متاحة في الفترة الحالية."
          imageSource={assets.empty.weekPlan}
          onAction={() => navigation.navigate("StudyPlanCreate")}
          title="لا توجد خطة أسبوعية"
        />
      </AppShell>
    );
  }

  const totalWeekTasks = weekPlan.days.reduce((sum, day) => sum + day.summary.total_tasks, 0);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#C92A35"
          description={formatDateRange(weekPlan.start_date, weekPlan.end_date)}
          imageSource={assets.characters.khota.thinking}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          title="خطة الأسبوع"
        />

        <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
          <AppButton onPress={() => shiftWeek(-1)} size="sm" title="الأسبوع السابق" variant="secondary" />
          <AppButton onPress={() => setStartDate(undefined)} size="sm" title="الأسبوع الحالي" />
          <AppButton onPress={() => shiftWeek(1)} size="sm" title="الأسبوع التالي" variant="secondary" />
        </View>

        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <AppText variant="title" weight="bold">
            ملخص الأسبوع
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            {totalWeekTasks} مهام مجدولة خلال هذا الأسبوع
          </AppText>
        </AppCard>

        <View style={{ gap: spacing.md }}>
          {weekPlan.days.map((day) => (
            <AppCard key={day.date} style={{ gap: spacing.md }} variant="default">
              <View style={{ gap: spacing.xs }}>
                <AppText variant="title" weight="semiBold">
                  {dayjs(day.date).format("dddd")}
                </AppText>
                <AppText color="text.secondary" variant="caption">
                  {day.date}
                </AppText>
              </View>

              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
                <AppText color="text.secondary" variant="bodySmall">
                  {day.summary.total_tasks} مهام
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  {day.summary.completed_tasks} مكتملة
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  {day.summary.pending_tasks} متبقية
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  {formatMinutes(day.summary.total_estimated_minutes)}
                </AppText>
              </View>

              {day.tasks.length === 0 ? (
                <AppText color="text.muted" variant="caption">
                  لا توجد مهام لهذا اليوم.
                </AppText>
              ) : (
                <View style={{ gap: spacing.sm }}>
                  {day.tasks.slice(0, 3).map((task) => (
                    <StudyTaskListItem
                      key={task.id}
                      onPress={() =>
                        navigation.navigate("StudyTaskDetails", {
                          taskId: task.id,
                          planId: task.plan.id,
                        })
                      }
                      showPlan
                      task={task}
                    />
                  ))}
                </View>
              )}
            </AppCard>
          ))}
        </View>
      </View>
    </AppShell>
  );
};
