import React from "react";
import { View } from "react-native";

import { spacing } from "../../theme";
import { AppBadge, AppCard, AppText } from "../ui";

type TaskStatus = "pending" | "in_progress" | "completed" | "skipped";

type TaskMiniCardProps = {
  title: string;
  description: string;
  status: TaskStatus;
  estimatedMinutes: number;
  onPress?: () => void;
};

const statusMap: Record<TaskStatus, { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }> = {
  pending: { label: "قيد الانتظار", tone: "warning" },
  in_progress: { label: "قيد التنفيذ", tone: "info" },
  completed: { label: "مكتملة", tone: "success" },
  skipped: { label: "متخطاة", tone: "neutral" },
};

export const TaskMiniCard = ({
  description,
  estimatedMinutes,
  onPress,
  status,
  title,
}: TaskMiniCardProps) => {
  const statusMeta = statusMap[status];

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.md }} variant="default">
      <View style={{ gap: spacing.sm }}>
        <AppBadge label={statusMeta.label} tone={statusMeta.tone} />
        <AppText variant="title" weight="semiBold">
          {title}
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          {description}
        </AppText>
      </View>
      <AppText color="text.muted" variant="caption">
        {estimatedMinutes} دقيقة تقريبًا
      </AppText>
    </AppCard>
  );
};
