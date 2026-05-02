import React, { useState } from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppProgressBar,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatDateRange } from "../../../utils/dates";
import { formatMinutes, formatPercentage, parsePercentage } from "../../../utils/formatters";
import {
  useCompleteStudyTaskMutation,
  useDeleteStudyPlanMutation,
  useReopenStudyTaskMutation,
  useSkipStudyTaskMutation,
  useStudyPlanDetailQuery,
} from "../api/studyPlansQueries";
import { StudyPlanStatusBadge, StudyTaskActionButtons, StudyTaskListItem } from "../components";
import type { DifficultyLevel, GenerationType, StudyTask } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "StudyPlanDetails">;

type PendingAction = {
  taskId: number;
  action: TaskActionType;
} | null;

type TaskActionType = "complete" | "skip" | "reopen";

const difficultyMeta: Record<
  DifficultyLevel,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  easy: { label: "سهل", tone: "green" },
  medium: { label: "متوسط", tone: "gold" },
  hard: { label: "صعب", tone: "red" },
};

const generationMeta: Record<
  GenerationType,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  manual: { label: "يدوي", tone: "neutral" },
  ai: { label: "ذكاء اصطناعي", tone: "purple" },
};

export const StudyPlanDetailsScreen = ({ navigation, route }: Props) => {
  const { planId } = route.params;
  const planQuery = useStudyPlanDetailQuery(planId);
  const deleteMutation = useDeleteStudyPlanMutation();
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const plan = planQuery.data;

  const runTaskAction = async (
    task: StudyTask,
    action: TaskActionType,
    successMessage: string,
  ) => {
    setPendingAction({ taskId: task.id, action });
    setFeedbackMessage(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId: task.id, planId });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId: task.id, planId });
      } else {
        await reopenMutation.mutateAsync({ taskId: task.id, planId });
      }

      setFeedbackMessage(successMessage);
      await planQuery.refetch();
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

  const deletePlan = async () => {
    try {
      await deleteMutation.mutateAsync(planId);
      navigation.navigate("StudyPlans");
    } catch {
      // Mutation error is rendered inline.
    }
  };

  const confirmDelete = () => {
    Alert.alert("حذف الخطة", "سيتم حذف هذه الخطة ومهامها. هل تريد المتابعة؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => void deletePlan(),
      },
    ]);
  };

  if (planQuery.isLoading) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جاري تحميل تفاصيل الخطة..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (planQuery.isError || !plan) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={planQuery.error?.message}
          onRetry={() => void planQuery.refetch()}
          title="فشل تحميل تفاصيل الخطة"
        />
      </AppScreen>
    );
  }

  const completion = parsePercentage(plan.completion_percentage);
  const difficulty = difficultyMeta[plan.difficulty_level];
  const generation = generationMeta[plan.generation_type];
  const isActionPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <StudyPlanStatusBadge status={plan.status} />
            <AppBadge label={difficulty.label} tone={difficulty.tone} />
            <AppBadge label={generation.label} tone={generation.tone} />
          </View>

          <View style={{ gap: spacing.xs }}>
            <AppText variant="h2" weight="bold">
              {plan.title}
            </AppText>
            <AppText color="text.secondary" variant="body">
              {plan.subject.name}
            </AppText>
            <AppText color="text.muted" variant="caption">
              {formatDateRange(plan.start_date, plan.end_date)}
            </AppText>
          </View>

          {plan.description ? (
            <AppText color="text.secondary" variant="bodySmall">
              {plan.description}
            </AppText>
          ) : null}

          <View style={{ gap: spacing.sm }}>
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <AppText color="text.secondary" variant="bodySmall">
                {plan.completed_tasks} / {plan.total_tasks} مهام مكتملة
              </AppText>
              <AppText color="brand.primary" variant="bodySmall" weight="semiBold">
                {formatPercentage(plan.completion_percentage)}
              </AppText>
            </View>
            <AppProgressBar progress={completion / 100} tone="green" />
          </View>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <AppText variant="title" weight="bold">
            تفاصيل الخطة
          </AppText>
          <View style={{ gap: spacing.sm }}>
            <AppText color="text.secondary" variant="bodySmall">
              الهدف: {plan.goal || "غير محدد"}
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              الدراسة اليومية: {formatMinutes(plan.daily_study_minutes)}
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              عدد المهام: {plan.total_tasks}
            </AppText>
            <AppText color="text.muted" variant="caption">
              تقدم الخطة يتحدث تلقائيًا بعد أي إجراء على المهام.
            </AppText>
          </View>
        </AppCard>

        {feedbackMessage ? (
          <AppText color="brand.primary" variant="bodySmall">
            {feedbackMessage}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <AppText variant="title" weight="bold">
            مهام الخطة
          </AppText>
          {plan.tasks.length === 0 ? (
            <AppEmptyState
              description="قد ينشئ الباك المهام بعد إنشاء الخطة أو تبقى الخطة بدون مهام حالياً."
              title="لا توجد مهام في هذه الخطة"
            />
          ) : (
            <View style={{ gap: spacing.md }}>
              {plan.tasks.map((task) => (
                <StudyTaskListItem
                  key={task.id}
                  actions={
                    <StudyTaskActionButtons
                      isCompleting={isActionPending(task.id, "complete")}
                      isReopening={isActionPending(task.id, "reopen")}
                      isSkipping={isActionPending(task.id, "skip")}
                      onComplete={() => void runTaskAction(task, "complete", "تم إكمال المهمة.")}
                      onReopen={() => void runTaskAction(task, "reopen", "تمت إعادة فتح المهمة.")}
                      onSkip={() => void runTaskAction(task, "skip", "تم تأجيل المهمة.")}
                      status={task.status}
                    />
                  }
                  onPress={() =>
                    navigation.navigate("StudyTaskDetails", {
                      taskId: task.id,
                      planId,
                    })
                  }
                  task={task}
                />
              ))}
            </View>
          )}
        </View>

        {deleteMutation.error ? (
          <AppText color="semantic.error" variant="bodySmall">
            {deleteMutation.error.message || "فشل حذف الخطة"}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <AppButton disabled fullWidth title="تعديل الخطة سيضاف لاحقًا" variant="secondary" />
          <AppButton
            fullWidth
            loading={deleteMutation.isPending}
            onPress={confirmDelete}
            title="حذف الخطة"
            variant="danger"
          />
        </View>
      </View>
    </AppScreen>
  );
};
