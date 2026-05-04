import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppCard,
  AppErrorState,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatDate } from "../../../utils/dates";
import { formatMinutes } from "../../../utils/formatters";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import {
  useCompleteStudyTaskMutation,
  useReopenStudyTaskMutation,
  useSkipStudyTaskMutation,
  useStudyTaskDetailQuery,
} from "../api/studyPlansQueries";
import { StudyTaskActionButtons } from "../components";

type Props = NativeStackScreenProps<AppStackParamList, "StudyTaskDetails">;

type PendingAction = "complete" | "skip" | "reopen" | null;

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export const StudyTaskDetailsScreen = ({ route }: Props) => {
  const { planId, taskId } = route.params;
  const taskQuery = useStudyTaskDetailQuery(taskId);
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const runAction = async (action: Exclude<PendingAction, null>, successMessage: string) => {
    setPendingAction(action);
    setFeedback(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId, planId });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId, planId });
      } else {
        await reopenMutation.mutateAsync({ taskId, planId });
      }

      setFeedback({ type: "success", message: successMessage });
      await taskQuery.refetch();
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تحديث المهمة.";
      setFeedback({ type: "error", message });
    } finally {
      setPendingAction(null);
    }
  };

  if (taskQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل تفاصيل المهمة..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={taskQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => void taskQuery.refetch()}
          title="فشل تحميل تفاصيل المهمة"
        />
      </AppShell>
    );
  }

  const task = taskQuery.data;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#C92A35"
          description="تحديث حالة المهمة ينعكس تلقائيًا على اليوم والأسبوع والخطة."
          imageSource={assets.characters.khota.success}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          title="تفاصيل المهمة"
        />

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
            أُنجزت في: {task.completed_at || "لم تكتمل بعد"}
          </AppText>
        </AppCard>

        {feedback?.type === "success" ? (
          <AppSuccessState
            compact
            description={feedback.message}
            imageSource={assets.success.taskCompleted}
            title="تم تحديث المهمة"
          />
        ) : null}

        {feedback?.type === "error" ? (
          <AppErrorState
            compact
            description={feedback.message}
            imageSource={assets.empty.apiError}
            title="تعذر تحديث المهمة"
          />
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
    </AppShell>
  );
};
