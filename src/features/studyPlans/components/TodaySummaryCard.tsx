import React from "react";
import { View } from "react-native";

import { AppCard, AppIcon, AppProgressBar, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import { formatMinutes } from "../../../utils/formatters";
import type { TaskSummary } from "../types";

type TodaySummaryCardProps = {
  summary: TaskSummary;
};

export const TodaySummaryCard = ({ summary }: TodaySummaryCardProps) => {
  const progress =
    summary.total_tasks > 0 ? summary.completed_tasks / summary.total_tasks : 0;

  return (
    <AppCard style={{ gap: spacing.lg }} variant="elevated">
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" weight="bold">
          خطة اليوم
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          {formatMinutes(summary.total_estimated_minutes)} دراسة مخططة اليوم
        </AppText>
      </View>

      <AppProgressBar progress={progress} tone="green" />

      <View
        style={{
          flexDirection: getDirectionalRow(),
          flexWrap: "wrap",
          gap: spacing.md,
        }}
      >
        <View style={{ minWidth: 84, gap: spacing.xs }}>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="brand.primary" name="list-outline" size={14} />
            <AppText color="brand.primary" variant="h3" weight="bold">
              {summary.total_tasks}
            </AppText>
          </View>
          <AppText color="text.secondary" variant="caption">
            كل المهام
          </AppText>
        </View>
        <View style={{ minWidth: 84, gap: spacing.xs }}>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="semantic.success" name="checkmark-circle-outline" size={14} />
            <AppText color="semantic.success" variant="h3" weight="bold">
              {summary.completed_tasks}
            </AppText>
          </View>
          <AppText color="text.secondary" variant="caption">
            مكتملة
          </AppText>
        </View>
        <View style={{ minWidth: 84, gap: spacing.xs }}>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="semantic.warning" name="time-outline" size={14} />
            <AppText color="semantic.warning" variant="h3" weight="bold">
              {summary.pending_tasks}
            </AppText>
          </View>
          <AppText color="text.secondary" variant="caption">
            متبقية
          </AppText>
        </View>
      </View>
    </AppCard>
  );
};
