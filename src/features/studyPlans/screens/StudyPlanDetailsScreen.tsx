import { ui , uiFormat } from "../../../config/language";
import { Planner } from "../local/Planner";
import { SaveOffline } from "../local/OfflineShelf";
import React, { useRef, useState } from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppProgressBar,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { formatDateRange } from "../../../utils/dates";
import { formatMinutes, formatPercentage, parsePercentage } from "../../../utils/formatters";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useResultJobId } from "../../aiJobs/hooks/useResultJobId";
import { AIJobFeedback } from "../../aiJobs/components";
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

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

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
  const { colors } = useAppTheme();
  const { planId, jobId } = route.params;
  const planQuery = useStudyPlanDetailQuery(planId);
  const deleteMutation = useDeleteStudyPlanMutation();
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const lock = useRef(false);
  const [moving, setMoving] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const plan = planQuery.data;
  // Only an AI-generated plan has a job to rate; manual plans carry no rating card.
  const ratingJobId = useResultJobId({
    character: "khota",
    resultType: "study_plan",
    resultId: planId,
    jobId,
    enabled: plan?.generation_type === "ai",
  });

  const runTaskAction = async (task: StudyTask, action: TaskActionType, successMessage: string) => {
    if (lock.current || moving || deleteMutation.isPending) return;
    lock.current = true;
    setPendingAction({ taskId: task.id, action });
    setFeedback(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId: task.id, planId });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId: task.id, planId });
      } else {
        await reopenMutation.mutateAsync({ taskId: task.id, planId });
      }

      setFeedback({ type: "success", message: successMessage });
      await planQuery.refetch();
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

  const deletePlan = async () => {
    if (moving || lock.current) return;
    lock.current = true;
    try {
      await deleteMutation.mutateAsync(planId);
      navigateToTab(navigation, "Plans");
    } catch {
      // Mutation error is rendered inline.
    } finally {
      lock.current = false;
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
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل تفاصيل الخطة...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (planQuery.isError || !plan || plan.id !== planId || !Array.isArray(plan.tasks)) {
    // A stale or unconfirmed plan must never render another plan's tasks.
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={planQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => void planQuery.refetch()}
          title={ui("فشل تحميل تفاصيل الخطة")}
        />
      </AppShell>
    );
  }

  const completion = parsePercentage(plan.completion_percentage);
  // A value the app does not know yet must not crash the screen.
  const difficulty = difficultyMeta[plan.difficulty_level] ?? { label: plan.difficulty_level, tone: "neutral" as const };
  const generation = generationMeta[plan.generation_type] ?? { label: plan.generation_type, tone: "neutral" as const };
  const isActionPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.khota}
          description={formatDateRange(plan.start_date, plan.end_date)}
          imageSource={assets.characters.khota.success}
          name={ui("خُطى")}
          role={ui("تنظيم اليوم والخطط")}
          statusLabel={ui("متاح")}
          statusTone="red"
          title={plan.title}
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <StudyPlanStatusBadge status={plan.status} />
            <AppBadge label={difficulty.label} tone={difficulty.tone} />
            <AppBadge label={generation.label} tone={generation.tone} />
          </View>

          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="brand.primary" name="book-outline" size={18} />
            <AppText variant="title" weight="bold">
              {plan.subject?.name ?? ui("بدون مادة")}
            </AppText>
          </View>
          <AppText color="text.secondary" variant="bodySmall">
            {plan.description || ui("لا يوجد وصف إضافي لهذه الخطة.")}
          </AppText>

          <AppProgressBar
            label={uiFormat("{0} / {1} مهام مكتملة ({2})", plan.completed_tasks, plan.total_tasks, formatPercentage(plan.completion_percentage))}
            progress={completion / 100}
            tone="green"
          />
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <BaraqSectionHeader showThread={false} title={ui("تفاصيل الخطة")} />
          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
              <AppIcon color="text.muted" name="flag-outline" size={16} />
              <AppText color="text.secondary" variant="bodySmall">{ui("الهدف:")}{" "}{plan.goal || ui("غير محدد")}
              </AppText>
            </View>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
              <AppIcon color="text.muted" name="time-outline" size={16} />
              <AppText color="text.secondary" variant="bodySmall">{ui("الدراسة اليومية:")}{" "}{formatMinutes(plan.daily_study_minutes)}
              </AppText>
            </View>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
              <AppIcon color="text.muted" name="list-outline" size={16} />
              <AppText color="text.secondary" variant="bodySmall">{ui("عدد المهام:")}{" "}{plan.total_tasks}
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

        <View style={{ gap: spacing.md }}>
          <Planner key={plan.id} plan={plan} blocked={moving || !!pendingAction || deleteMutation.isPending || planQuery.isFetching}
            onBusy={value => {
              if (value && lock.current) return false;
              lock.current = value;
              setMoving(value);
              return true;
            }} />
          {!moving && !pendingAction && !deleteMutation.isPending && !planQuery.isFetching ?
            <SaveOffline data={{ kind: "plan", id: plan.id, title: plan.title,
              tasks: plan.tasks.map(t => ({ date: t.task_date, title: t.title, minutes: t.estimated_minutes, done: t.status === "completed" })) }} /> : null}
          <BaraqSectionHeader description={uiFormat("{0} مهمة", plan.tasks.length)} showThread={false} title={ui("مهام الخطة")} />
          {plan.tasks.length === 0 ? (
            <AppEmptyState
              description={ui("قد ينشئ الباك المهام بعد إنشاء الخطة أو تبقى الخطة بدون مهام حاليًا.")}
              imageSource={assets.empty.studyPlans}
              title={ui("لا توجد مهام في هذه الخطة")}
            />
          ) : (
            <View style={{ gap: spacing.md }}>
              {plan.tasks.map((task, index) => (
                <FadeInView delay={index * 60} key={task.id}>
                  <StudyTaskListItem
                    actions={
                      <StudyTaskActionButtons
                        isCompleting={isActionPending(task.id, "complete")}
                        isReopening={isActionPending(task.id, "reopen")}
                        isSkipping={isActionPending(task.id, "skip")}
                        onComplete={() => void runTaskAction(task, "complete", "تم إكمال المهمة.")}
                        onReopen={() => void runTaskAction(task, "reopen", "تمت إعادة فتح المهمة.")}
                        onSkip={() => void runTaskAction(task, "skip", "تم تخطّي المهمة.")}
                        status={task.status}
                      />
                    }
                    onPress={() =>
                      navigateTo(navigation, "StudyTaskDetails", {
                        taskId: task.id,
                        planId,
                      })
                    }
                    task={task}
                  />
                </FadeInView>
              ))}
            </View>
          )}
        </View>

        {plan.generation_type === "ai" && ratingJobId ? (
          <AIJobFeedback key={[plan.id, ratingJobId].join("/")} kind="plan" publicId={ratingJobId} />
        ) : null}

        {deleteMutation.error ? (
          <AppText color="semantic.error" variant="bodySmall">
            {deleteMutation.error.message || ui("فشل حذف الخطة")}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <AppButton
            fullWidth
            leftIcon={
              !deleteMutation.isPending ? (
                <AppIcon color="text.inverse" name="trash-outline" size={18} />
              ) : undefined
            }
            loading={deleteMutation.isPending}
            disabled={moving || !!pendingAction}
            onPress={confirmDelete}
            title={ui("حذف الخطة")}
            variant="danger"
          />
        </View>
      </View>
    </AppShell>
  );
};
