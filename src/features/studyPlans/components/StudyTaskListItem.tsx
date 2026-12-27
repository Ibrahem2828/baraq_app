import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqGoldThread } from "../../../design";
import { spacing } from "../../../theme";
import { formatDate } from "../../../utils/dates";
import { formatMinutes } from "../../../utils/formatters";
import type { StudyTask, StudyTaskPriority, StudyTaskStatus, TodayTask } from "../types";

type TaskWithOptionalPlan = StudyTask & {
  plan?: TodayTask["plan"];
};

const statusMeta: Record<
  StudyTaskStatus,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  pending: { label: "بانتظارك", tone: "warning" },
  in_progress: { label: "قيد التنفيذ", tone: "info" },
  completed: { label: "مكتملة", tone: "success" },
  skipped: { label: "متخطاة", tone: "neutral" },
};

const priorityMeta: Record<
  StudyTaskPriority,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  low: { label: "أولوية منخفضة", tone: "neutral" },
  medium: { label: "أولوية متوسطة", tone: "blue" },
  high: { label: "أولوية عالية", tone: "red" },
};

type StudyTaskListItemProps = {
  task: TaskWithOptionalPlan;
  showPlan?: boolean;
  showPhaseSevenHint?: boolean;
  onPress?: () => void;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
};

export const StudyTaskListItem = ({
  actions,
  footer,
  onPress,
  showPhaseSevenHint = false,
  showPlan = false,
  task,
}: StudyTaskListItemProps) => {
  const status = statusMeta[task.status];
  const priority = priorityMeta[task.priority];

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.md }} variant="default">
      <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
        <AppBadge label={status.label} tone={status.tone} />
        <AppBadge label={priority.label} tone={priority.tone} />
      </View>

      <View style={{ gap: spacing.xs }}>
        <BaraqGoldThread active={task.status === "in_progress"} disabled={task.status === "completed" || task.status === "skipped"} variant="selection" />
        <AppText variant="title" weight="semiBold">
          {task.title}
        </AppText>
        {task.description ? (
          <AppText color="text.secondary" variant="bodySmall">
            {task.description}
          </AppText>
        ) : null}
        {showPlan && task.plan ? (
          <AppText color="brand.primary" variant="caption" weight="semiBold">
            {task.plan.title} - {task.plan.subject.name}
          </AppText>
        ) : null}
      </View>

      <View
        style={{
          flexDirection: getDirectionalRow(),
          flexWrap: "wrap",
          gap: spacing.md,
        }}
      >
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.muted" name="calendar-outline" size={13} />
          <AppText color="text.muted" variant="caption">
            {formatDate(task.task_date)}
          </AppText>
        </View>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.muted" name="time-outline" size={13} />
          <AppText color="text.muted" variant="caption">
            {formatMinutes(task.estimated_minutes)}
          </AppText>
        </View>
      </View>

      {showPhaseSevenHint ? (
        <AppText color="text.muted" variant="caption">{ui("سيتم تفعيل إدارة المهام في المرحلة القادمة.")}</AppText>
      ) : null}

      {actions}
      {footer}
    </AppCard>
  );
};
