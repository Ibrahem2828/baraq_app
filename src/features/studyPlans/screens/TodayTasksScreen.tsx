import { shortTask } from "../local/schedule";
import React, { useRef, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import { AppButton, AppText, AppEmptyState, AppErrorState, AppLoading, AppSuccessState } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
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

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export const TodayTasksScreen = ({ navigation, route }: Props) => {
  const { colors } = useAppTheme();
  const todayPlanQuery = useTodayPlanQuery();
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [quick, filter] = useState(route.params?.quick === true);
  const lock = useRef(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const runAction = async (task: TodayTask, action: TaskActionType, statusLabel: string) => {
    if (lock.current) return;
    lock.current = true;
    setPendingAction({ taskId: task.id, action });
    setFeedback(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else {
        await reopenMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      }

      setFeedback({
        type: "success",
        message: `تم تحديث المهمة إلى "${statusLabel}".`,
      });
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تحديث المهمة.";

      setFeedback({
        type: "error",
        message,
      });
    } finally {
      lock.current = false;
      setPendingAction(null);
    }
  };

  if (todayPlanQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل مهام اليوم..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (todayPlanQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={todayPlanQuery.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void todayPlanQuery.refetch()}
          title="فشل تحميل خطة اليوم"
        />
      </AppShell>
    );
  }

  const todayPlan = todayPlanQuery.data;

  if (!todayPlan || todayPlan.tasks.length === 0) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppEmptyState
          actionLabel="إنشاء خطة"
          description="لا توجد مهام مجدولة لليوم حاليًا."
          imageSource={assets.empty.todayTasks}
          onAction={() => navigation.navigate("StudyPlanCreate")}
          title="مهام اليوم فارغة"
        />
      </AppShell>
    );
  }

  const visible = quick ? todayPlan.tasks.filter(shortTask) : todayPlan.tasks;
  const isActionPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.khota}
          description="نفّذ مهامك اليومية وحدّث حالتها مباشرة من هنا."
          imageSource={assets.characters.khota.happy}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          statusTone="red"
          title="مهام اليوم"
        />

        <AppButton variant="secondary" title={quick ? "عرض كل المهام" : "لديّ ١٥ دقيقة"} onPress={() => filter(!quick)} />
        {!visible.length ? <AppText>لا توجد مهام متبقية في حدود ١٥ دقيقة.</AppText> : null}
        <TodaySummaryCard summary={todayPlan.summary} />

        {feedback?.type === "success" ? (
          <AppSuccessState
            compact
            action={{
              label: "العودة للرئيسية",
              onPress: () => navigateToTab(navigation, "Home"),
              variant: "secondary",
            }}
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

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader description={`${visible.length} مهمة`} showThread={false} title="قائمة المهام" />
          {visible.map((task, index) => (
            <FadeInView delay={index * 60} key={task.id}>
              <StudyTaskListItem
                actions={
                  <StudyTaskActionButtons
                    isCompleting={isActionPending(task.id, "complete")}
                    isReopening={isActionPending(task.id, "reopen")}
                    isSkipping={isActionPending(task.id, "skip")}
                    onComplete={() => void runAction(task, "complete", "مكتملة")}
                    onReopen={() => void runAction(task, "reopen", "بانتظارك")}
                    onSkip={() => void runAction(task, "skip", "متخطّاة")}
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
            </FadeInView>
          ))}
        </View>
      </View>
    </AppShell>
  );
};
