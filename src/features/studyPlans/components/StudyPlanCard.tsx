import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppIcon, AppProgressBar, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";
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
  const { colors } = useAppTheme();
  const completion = parsePercentage(plan.completion_percentage);
  const difficulty = difficultyMeta[plan.difficulty_level];

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.lg }} variant="elevated">
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
          <StudyPlanStatusBadge status={plan.status} />
          <AppBadge label={difficulty.label} tone={difficulty.tone} />
        </View>

        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.md,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: withOpacity(colors.brand.primary, 12),
            }}
          >
            <AppIcon color="brand.primary" name="book-outline" size={18} />
          </View>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="title" weight="bold">
              {plan.title}
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              {plan.subject.name}
            </AppText>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
              <AppIcon color="text.muted" name="calendar-outline" size={13} />
              <AppText color="text.muted" variant="caption">
                {formatDateRange(plan.start_date, plan.end_date)}
              </AppText>
            </View>
          </View>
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
            {plan.completed_tasks} / {plan.total_tasks}{" "}{ui("مهام")}</AppText>
          <AppText color="brand.primary" variant="bodySmall" weight="semiBold">
            {formatPercentage(plan.completion_percentage)}
          </AppText>
        </View>
        <AppProgressBar progress={completion / 100} tone="green" />
      </View>
    </AppCard>
  );
};
