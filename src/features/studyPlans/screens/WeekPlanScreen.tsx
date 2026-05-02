import dayjs from "dayjs";
import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatApiDate, formatDateRange } from "../../../utils/dates";
import { formatMinutes } from "../../../utils/formatters";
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
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جاري تحميل خطة الأسبوع..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (weekPlanQuery.isError) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={weekPlanQuery.error.message}
          onRetry={() => void weekPlanQuery.refetch()}
          title="فشل تحميل خطة الأسبوع"
        />
      </AppScreen>
    );
  }

  const weekPlan = weekPlanQuery.data;

  if (!weekPlan || weekPlan.days.length === 0) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppEmptyState
          description="لا توجد مهام أسبوعية متاحة في الفترة الحالية."
          title="لا توجد خطة أسبوعية"
        />
      </AppScreen>
    );
  }

  const totalWeekTasks = weekPlan.days.reduce((sum, day) => sum + day.summary.total_tasks, 0);

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            خطة الأسبوع
          </AppText>
          <AppText color="text.secondary" variant="body">
            {formatDateRange(weekPlan.start_date, weekPlan.end_date)}
          </AppText>
        </View>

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
    </AppScreen>
  );
};
