import React from "react";
import { View } from "react-native";

import { assets } from "../../../assets/assets";
import {
  AppButton,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppSuccessState,
} from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { spacing } from "../../../theme";
import { StudyTaskActionButtons, StudyTaskListItem } from "../../studyPlans/components";
import type { TodayTask } from "../../studyPlans/types";
import type { TaskActionType, TaskFeedback } from "../hooks/useTodayTaskActions";
import { HomeSkeleton } from "./HomeSkeleton";

type Props = {
  tasks: TodayTask[];
  isLoading: boolean;
  error: { message: string } | null;
  feedback: TaskFeedback;
  isPending: (taskId: number, action: TaskActionType) => boolean;
  onRun: (task: TodayTask, action: TaskActionType, message: string) => void;
  onRetry: () => void;
  onOpenAll: () => void;
  onOpenTask: (task: TodayTask) => void;
  onCreatePlan: () => void;
};

export const TodaySection = ({
  error,
  feedback,
  isLoading,
  isPending,
  onCreatePlan,
  onOpenAll,
  onOpenTask,
  onRetry,
  onRun,
  tasks,
}: Props) => (
  <>
    {feedback?.type === "success" ? (
      <AppSuccessState
        compact
        action={{ label: "عرض مهام اليوم", onPress: onOpenAll, variant: "secondary" }}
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
      <BaraqSectionHeader
        action={
          <AppButton
            onPress={onOpenAll}
            rightIcon={<AppIcon color="brand.primary" name="chevron-back" size={16} />}
            size="sm"
            title="عرض الكل"
            variant="ghost"
          />
        }
        showThread={false}
        title="اليوم"
      />
      {isLoading ? (
        <HomeSkeleton cards={2} label="جاري تحميل مهام اليوم..." />
      ) : error ? (
        <AppErrorState
          compact
          description={error.message}
          imageSource={assets.empty.apiError}
          onAction={onRetry}
          title="تعذر تحميل مهام اليوم"
        />
      ) : tasks.length > 0 ? (
        <View style={{ gap: spacing.md }}>
          {tasks.map((task) => (
            <StudyTaskListItem
              key={task.id}
              actions={
                <StudyTaskActionButtons
                  isCompleting={isPending(task.id, "complete")}
                  isReopening={isPending(task.id, "reopen")}
                  isSkipping={isPending(task.id, "skip")}
                  onComplete={() => onRun(task, "complete", "تم إكمال المهمة.")}
                  onReopen={() => onRun(task, "reopen", "تمت إعادة فتح المهمة.")}
                  onSkip={() => onRun(task, "skip", "تم تخطي المهمة.")}
                  status={task.status}
                />
              }
              onPress={() => onOpenTask(task)}
              showPlan
              task={task}
            />
          ))}
        </View>
      ) : (
        <AppEmptyState
          compact
          actionLabel="إنشاء خطة"
          description="لا مهام مجدولة لليوم. أنشئ خطة لتظهر مهامك هنا."
          imageSource={assets.empty.todayTasks}
          onAction={onCreatePlan}
          title="لا توجد مهام اليوم"
        />
      )}
    </View>
  </>
);
