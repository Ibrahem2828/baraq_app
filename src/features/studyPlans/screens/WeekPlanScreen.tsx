import dayjs from "dayjs";
import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppListRow,
  AppLoading,
  AppProgressBar,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatApiDate, formatDateRange } from "../../../utils/dates";
import { formatMinutes } from "../../../utils/formatters";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useWeekPlanQuery } from "../api/studyPlansQueries";
import { shift } from "../local/schedule";
import type { StudyTaskStatus } from "../types";
import { formatTaskCount } from "../utils/taskCount";

type Props = NativeStackScreenProps<AppStackParamList, "WeekPlan">;

const taskStatusIconMeta: Record<StudyTaskStatus, { icon: React.ComponentProps<typeof AppIcon>["name"]; color: string }> = {
  pending: { icon: "ellipse-outline", color: "semantic.warning" },
  in_progress: { icon: "play-circle-outline", color: "semantic.info" },
  completed: { icon: "checkmark-circle", color: "semantic.success" },
  skipped: { icon: "arrow-redo-circle-outline", color: "text.muted" },
};

export const WeekPlanScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const [startDate, setStartDate] = useState<string | undefined>(undefined);
  const weekPlanQuery = useWeekPlanQuery(startDate);

  const shiftWeek = (direction: -1 | 1) => {
    const baseDate = dayjs(startDate ?? formatApiDate(dayjs()));
    setStartDate(formatApiDate(baseDate.add(direction * 7, "day")));
  };

  const weekNavigation = (
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
      <AppButton
        leftIcon={<AppIcon color="text.primary" name="chevron-forward-outline" size={16} />}
        onPress={() => shiftWeek(-1)}
        size="sm"
        title="الأسبوع السابق"
        variant="secondary"
      />
      <AppButton onPress={() => setStartDate(undefined)} size="sm" title="الأسبوع الحالي" />
      <AppButton
        onPress={() => shiftWeek(1)}
        rightIcon={<AppIcon color="text.primary" name="chevron-back-outline" size={16} />}
        size="sm"
        title="الأسبوع التالي"
        variant="secondary"
      />
    </View>
  );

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
      <AppShell backgroundColor="surface.background" scroll>
        <View style={{ gap: spacing["2xl"] }}>
          {weekNavigation}
          <AppEmptyState
            actionLabel="إنشاء خطة"
            description="لا توجد مهام في هذا الأسبوع. يمكنك الانتقال إلى أسبوع آخر أو إنشاء خطة."
            imageSource={assets.empty.weekPlan}
            onAction={() => navigation.navigate("AITaskForm", { character: "khota" })}
            title="لا توجد مهام هذا الأسبوع"
          />
        </View>
      </AppShell>
    );
  }

  // Always show all seven days of the week, including days with no scheduled tasks.
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = shift(weekPlan.start_date, i);
    return (
      weekPlan.days.find((day) => day.date === date) ?? {
        date,
        summary: { total_tasks: 0, completed_tasks: 0, pending_tasks: 0, total_estimated_minutes: 0 },
        tasks: [],
      }
    );
  });
  const totalWeekTasks = days.reduce((sum, day) => sum + day.summary.total_tasks, 0);
  const completedWeekTasks = days.reduce((sum, day) => sum + day.summary.completed_tasks, 0);
  const weekProgress = totalWeekTasks > 0 ? completedWeekTasks / totalWeekTasks : 0;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.khota}
          description={formatDateRange(weekPlan.start_date, weekPlan.end_date)}
          imageSource={assets.characters.khota.thinking}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          statusTone="red"
          title="خطة الأسبوع"
        />

        {weekNavigation}

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <BaraqSectionHeader showThread={false} title="ملخص الأسبوع" />
          <AppProgressBar
            label={`${completedWeekTasks} / ${totalWeekTasks} مهام مكتملة خلال هذا الأسبوع`}
            progress={weekProgress}
            tone="blue"
          />
        </AppCard>

        <View style={{ gap: spacing.md }}>
          {days.map((day, index) => (
            <FadeInView delay={index * 60} key={day.date}>
              <AppCard style={{ gap: spacing.md }} variant="default">
                <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
                  <AppIcon color="brand.primary" name="calendar-outline" size={18} />
                  <View style={{ gap: 2 }}>
                    <AppText variant="title" weight="semiBold">
                      {dayjs(day.date).format("dddd")}
                    </AppText>
                    <AppText color="text.secondary" variant="caption">
                      {dayjs(day.date).format("D MMMM")}
                    </AppText>
                  </View>
                </View>

                <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
                  <AppText color="text.secondary" variant="bodySmall">
                    {formatTaskCount(day.summary.total_tasks)}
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
                  <View>
                    {day.tasks.map((task) => (
                      <AppListRow
                        description={`${task.plan.subject?.name ?? "بدون مادة"} • ${formatMinutes(task.estimated_minutes)}`}
                        icon={(taskStatusIconMeta[task.status] ?? taskStatusIconMeta.pending).icon}
                        iconColor={(taskStatusIconMeta[task.status] ?? taskStatusIconMeta.pending).color}
                        key={task.id}
                        label={task.title}
                        onPress={() =>
                          navigation.navigate("StudyTaskDetails", {
                            taskId: task.id,
                            planId: task.plan.id,
                          })
                        }
                      />
                    ))}
                  </View>
                )}
              </AppCard>
            </FadeInView>
          ))}
        </View>
      </View>
    </AppShell>
  );
};
