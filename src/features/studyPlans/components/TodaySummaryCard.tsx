import React from "react";
import { View } from "react-native";

import { AppCard, AppProgressBar, AppText } from "../../../components/ui";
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
          <AppText color="brand.primary" variant="h3" weight="bold">
            {summary.total_tasks}
          </AppText>
          <AppText color="text.secondary" variant="caption">
            كل المهام
          </AppText>
        </View>
        <View style={{ minWidth: 84, gap: spacing.xs }}>
          <AppText color="semantic.success" variant="h3" weight="bold">
            {summary.completed_tasks}
          </AppText>
          <AppText color="text.secondary" variant="caption">
            مكتملة
          </AppText>
        </View>
        <View style={{ minWidth: 84, gap: spacing.xs }}>
          <AppText color="semantic.warning" variant="h3" weight="bold">
            {summary.pending_tasks}
          </AppText>
          <AppText color="text.secondary" variant="caption">
            متبقية
          </AppText>
        </View>
      </View>
    </AppCard>
  );
};
