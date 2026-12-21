import { formatMinutes } from "../../../utils/formatters";
import type { TaskSummary } from "../types";

/**
 * One line for the plans tab: what today holds and how far along it is, so the
 * student does not have to open "مهام اليوم" to find out.
 */
export const describeToday = (summary: TaskSummary | undefined) => {
  if (!summary) {
    return "افتح مهام اليوم";
  }

  if (summary.total_tasks === 0) {
    return "لا توجد مهام مجدولة اليوم";
  }

  if (summary.completed_tasks >= summary.total_tasks) {
    return `أنجزت كل مهام اليوم (${summary.total_tasks})`;
  }

  return `${summary.completed_tasks} من ${summary.total_tasks} مهام مكتملة · ${formatMinutes(summary.total_estimated_minutes)}`;
};
