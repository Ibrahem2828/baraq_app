import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import {
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import {
  useCompleteStudyTaskMutation,
  useReopenStudyTaskMutation,
  useSkipStudyTaskMutation,
  useTodayPlanQuery,
} from "../api/studyPlansQueries";
import { StudyTaskActionButtons, StudyTaskListItem, TodaySummaryCard } from "../components";
import type { TodayTask } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "TodayTasks">;

type PendingAction = {
  taskId: number;
  action: TaskActionType;
} | null;

type TaskActionType = "complete" | "skip" | "reopen";

export const TodayTasksScreen = ({ navigation }: Props) => {
  const todayPlanQuery = useTodayPlanQuery();
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const runAction = async (
    task: TodayTask,
    action: TaskActionType,
    statusLabel: string,
  ) => {
    setPendingAction({ taskId: task.id, action });
    setFeedbackMessage(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else {
        await reopenMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      }

      setFeedbackMessage(`تم تحديث المهمة إلى "${statusLabel}".`);
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تحديث المهمة.";
      setFeedbackMessage(message);
    } finally {
      setPendingAction(null);
    }
  };

  if (todayPlanQuery.isLoading) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جاري تحميل مهام اليوم..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (todayPlanQuery.isError) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={todayPlanQuery.error.message}
          onRetry={() => void todayPlanQuery.refetch()}
          title="فشل تحميل خطة اليوم"
        />
      </AppScreen>
    );
  }

  const todayPlan = todayPlanQuery.data;

  if (!todayPlan || todayPlan.tasks.length === 0) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppEmptyState
          description="لا توجد مهام مجدولة لليوم حاليًا."
          title="مهام اليوم فارغة"
        />
      </AppScreen>
    );
  }

  const isActionPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            مهام اليوم
          </AppText>
          <AppText color="text.secondary" variant="body">
            نفّذ مهامك اليومية وحدّث حالتها مباشرة من هنا.
          </AppText>
        </View>

        <TodaySummaryCard summary={todayPlan.summary} />

        {feedbackMessage ? (
          <AppText color="brand.primary" variant="bodySmall">
            {feedbackMessage}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.md }}>
          {todayPlan.tasks.map((task) => (
            <StudyTaskListItem
              key={task.id}
              actions={
                <StudyTaskActionButtons
                  isCompleting={isActionPending(task.id, "complete")}
                  isReopening={isActionPending(task.id, "reopen")}
                  isSkipping={isActionPending(task.id, "skip")}
                  onComplete={() => void runAction(task, "complete", "مكتملة")}
                  onReopen={() => void runAction(task, "reopen", "بانتظارك")}
                  onSkip={() => void runAction(task, "skip", "مؤجلة")}
                  status={task.status}
                />
              }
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
      </View>
    </AppScreen>
  );
};
