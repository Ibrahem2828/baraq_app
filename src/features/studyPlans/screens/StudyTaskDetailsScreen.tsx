import { ui } from "../../../config/language";
import { FocusSession } from "../local/Controls";
import React, { useRef, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppCard,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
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
import type { StudyTaskPriority, StudyTaskStatus } from "../types";

const statusMeta: Record<
  StudyTaskStatus,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  pending: { label: "بانتظارك", tone: "warning" },
  in_progress: { label: "قيد التنفيذ", tone: "info" },
  completed: { label: "مكتملة", tone: "success" },
  skipped: { label: "متخطّاة", tone: "neutral" },
};

const priorityMeta: Record<
  StudyTaskPriority,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  low: { label: "أولوية منخفضة", tone: "neutral" },
  medium: { label: "أولوية متوسطة", tone: "blue" },
  high: { label: "أولوية عالية", tone: "red" },
};

type Props = NativeStackScreenProps<AppStackParamList, "StudyTaskDetails">;

type PendingAction = "complete" | "skip" | "reopen" | null;

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export const StudyTaskDetailsScreen = ({ route }: Props) => {
  const { colors } = useAppTheme();
  const { planId, taskId } = route.params;
  const taskQuery = useStudyTaskDetailQuery(taskId);
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const lock = useRef(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const runAction = async (action: Exclude<PendingAction, null>, successMessage: string) => {
    if (lock.current) return;
    lock.current = true;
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
      lock.current = false;
      setPendingAction(null);
    }
  };

  if (taskQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل تفاصيل المهمة...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (taskQuery.isError || !taskQuery.data || taskQuery.data.id !== taskId) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={taskQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => void taskQuery.refetch()}
          title={ui("فشل تحميل تفاصيل المهمة")}
        />
      </AppShell>
    );
  }

  const task = taskQuery.data;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.khota}
          description={ui("تحديث حالة المهمة ينعكس تلقائيًا على اليوم والأسبوع والخطة.")}
          imageSource={assets.characters.khota.success}
          name={ui("خُطى")}
          role={ui("تنظيم اليوم والخطط")}
          statusLabel={ui("متاح")}
          statusTone="red"
          title={ui("تفاصيل المهمة")}
        />

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="title" weight="bold">
            {task.title}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            {task.description || ui("لا يوجد وصف إضافي لهذه المهمة.")}
          </AppText>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge label={statusMeta[task.status].label} tone={statusMeta[task.status].tone} />
            <AppBadge label={priorityMeta[task.priority].label} tone={priorityMeta[task.priority].tone} />
          </View>

          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
              <AppIcon color="text.muted" name="calendar-outline" size={16} />
              <AppText color="text.secondary" variant="bodySmall">{ui("التاريخ:")}{" "}{formatDate(task.task_date)}
              </AppText>
            </View>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
              <AppIcon color="text.muted" name="time-outline" size={16} />
              <AppText color="text.secondary" variant="bodySmall">{ui("المدة التقديرية:")}{" "}{formatMinutes(task.estimated_minutes)}
              </AppText>
            </View>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
              <AppIcon color="text.muted" name="checkmark-done-outline" size={16} />
              <AppText color="text.secondary" variant="bodySmall">{ui("أُنجزت في:")}{" "}{task.completed_at ? formatDate(task.completed_at) : ui("لم تكتمل بعد")}
              </AppText>
            </View>
          </View>
        </AppCard>

        {feedback?.type === "success" ? (
          <AppSuccessState
            compact
            description={feedback.message}
            imageSource={assets.success.taskCompleted}
            title={ui("تم تحديث المهمة")}
          />
        ) : null}

        {feedback?.type === "error" ? (
          <AppErrorState
            compact
            description={feedback.message}
            imageSource={assets.empty.apiError}
            title={ui("تعذر تحديث المهمة")}
          />
        ) : null}

        <FocusSession key={task.id} />
        <StudyTaskActionButtons
          isCompleting={pendingAction === "complete"}
          isReopening={pendingAction === "reopen"}
          isSkipping={pendingAction === "skip"}
          onComplete={() => void runAction("complete", "تم إكمال المهمة.")}
          onReopen={() => void runAction("reopen", "تمت إعادة فتح المهمة.")}
          onSkip={() => void runAction("skip", "تم تخطّي المهمة.")}
          status={task.status}
        />
      </View>
    </AppShell>
  );
};
