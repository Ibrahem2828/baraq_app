import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import {
  AppCard,
  AppErrorState,
  AppLoading,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatDate } from "../../../utils/dates";
import { formatMinutes } from "../../../utils/formatters";
import {
  useCompleteStudyTaskMutation,
  useReopenStudyTaskMutation,
  useSkipStudyTaskMutation,
  useStudyTaskDetailQuery,
} from "../api/studyPlansQueries";
import { StudyTaskActionButtons } from "../components";

type Props = NativeStackScreenProps<AppStackParamList, "StudyTaskDetails">;

type PendingAction = "complete" | "skip" | "reopen" | null;

export const StudyTaskDetailsScreen = ({ route }: Props) => {
  const { planId, taskId } = route.params;
  const taskQuery = useStudyTaskDetailQuery(taskId);
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const runAction = async (action: Exclude<PendingAction, null>, successMessage: string) => {
    setPendingAction(action);
    setFeedbackMessage(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId, planId });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId, planId });
      } else {
        await reopenMutation.mutateAsync({ taskId, planId });
      }

      setFeedbackMessage(successMessage);
      await taskQuery.refetch();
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

  if (taskQuery.isLoading) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جاري تحميل تفاصيل المهمة..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={taskQuery.error?.message}
          onRetry={() => void taskQuery.refetch()}
          title="فشل تحميل تفاصيل المهمة"
        />
      </AppScreen>
    );
  }

  const task = taskQuery.data;

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            تفاصيل المهمة
          </AppText>
          <AppText color="text.secondary" variant="body">
            تحديث حالة المهمة ينعكس تلقائيًا على اليوم والأسبوع والخطة.
          </AppText>
        </View>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="title" weight="bold">
            {task.title}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            {task.description || "لا يوجد وصف إضافي لهذه المهمة."}
          </AppText>
        </AppCard>

        <AppCard style={{ gap: spacing.sm }} variant="default">
          <AppText color="text.secondary" variant="bodySmall">
            التاريخ: {formatDate(task.task_date)}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            المدة التقديرية: {formatMinutes(task.estimated_minutes)}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الأولوية: {task.priority}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الحالة: {task.status}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            أُنجزت في: {task.completed_at ? task.completed_at : "لم تكتمل بعد"}
          </AppText>
        </AppCard>

        {feedbackMessage ? (
          <AppText color="brand.primary" variant="bodySmall">
            {feedbackMessage}
          </AppText>
        ) : null}

        <StudyTaskActionButtons
          isCompleting={pendingAction === "complete"}
          isReopening={pendingAction === "reopen"}
          isSkipping={pendingAction === "skip"}
          onComplete={() => void runAction("complete", "تم إكمال المهمة.")}
          onReopen={() => void runAction("reopen", "تمت إعادة فتح المهمة.")}
          onSkip={() => void runAction("skip", "تم تأجيل المهمة.")}
          status={task.status}
        />
      </View>
    </AppScreen>
  );
};
