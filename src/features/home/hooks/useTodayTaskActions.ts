import { useState } from "react";

import {
  useCompleteStudyTaskMutation,
  useReopenStudyTaskMutation,
  useSkipStudyTaskMutation,
} from "../../studyPlans/api/studyPlansQueries";
import type { TodayTask } from "../../studyPlans/types";

export type TaskActionType = "complete" | "skip" | "reopen";
type PendingAction = { taskId: number; action: TaskActionType } | null;
export type TaskFeedback = { type: "success" | "error"; message: string } | null;

/** Complete / skip / reopen a task from the home list, tracking which button is busy. */
export const useTodayTaskActions = () => {
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState<TaskFeedback>(null);

  const run = async (task: TodayTask, action: TaskActionType, successMessage: string) => {
    setPendingAction({ taskId: task.id, action });
    setFeedback(null);
    try {
      const request = { taskId: task.id, planId: task.plan.id };
      if (action === "complete") await completeMutation.mutateAsync(request);
      else if (action === "skip") await skipMutation.mutateAsync(request);
      else await reopenMutation.mutateAsync(request);
      setFeedback({ type: "success", message: successMessage });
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

  const isPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  return { feedback, isPending, run };
};
