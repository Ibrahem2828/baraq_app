import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppProgressBar, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import { formatDateRange } from "../../../utils/dates";
import { formatPercentage, parsePercentage } from "../../../utils/formatters";
import type { DifficultyLevel, StudyPlanListItem } from "../types";
import { StudyPlanStatusBadge } from "./StudyPlanStatusBadge";

const difficultyMeta: Record<
  DifficultyLevel,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  easy: { label: "سهل", tone: "green" },
  medium: { label: "متوسط", tone: "gold" },
  hard: { label: "صعب", tone: "red" },
};

type StudyPlanCardProps = {
  plan: StudyPlanListItem;
  onPress?: () => void;
};

export const StudyPlanCard = ({ onPress, plan }: StudyPlanCardProps) => {
  const completion = parsePercentage(plan.completion_percentage);
  const difficulty = difficultyMeta[plan.difficulty_level];

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.lg }} variant="elevated">
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
          <StudyPlanStatusBadge status={plan.status} />
          <AppBadge label={difficulty.label} tone={difficulty.tone} />
        </View>

        <View style={{ gap: spacing.xs }}>
          <AppText variant="title" weight="bold">
            {plan.title}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            {plan.subject.name}
          </AppText>
          <AppText color="text.muted" variant="caption">
            {formatDateRange(plan.start_date, plan.end_date)}
          </AppText>
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <View
          style={{
            flexDirection: getDirectionalRow(),
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.md,
          }}
        >
          <AppText color="text.secondary" variant="bodySmall">
            {plan.completed_tasks} / {plan.total_tasks} مهام
          </AppText>
          <AppText color="brand.primary" variant="bodySmall" weight="semiBold">
            {formatPercentage(plan.completion_percentage)}
          </AppText>
        </View>
        <AppProgressBar progress={completion / 100} tone="green" />
      </View>
    </AppCard>
  );
};
