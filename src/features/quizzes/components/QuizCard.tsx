import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppIcon, AppProgressBar, AppText } from "../../../components/ui";
import type { AppIconName } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import { formatMinutes, formatPercentage, parsePercentage } from "../../../utils/formatters";
import type {
  DifficultyLevel,
  QuizListItem,
  QuizStatus,
  QuizType,
} from "../types";

const difficultyMeta: Record<
  DifficultyLevel,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  easy: { label: "سهل", tone: "green" },
  medium: { label: "متوسط", tone: "gold" },
  hard: { label: "صعب", tone: "red" },
};

const typeMeta: Record<QuizType, { label: string; icon: AppIconName }> = {
  practice: { label: "تدريب", icon: "school-outline" },
  exam: { label: "اختبار", icon: "document-text-outline" },
  quick: { label: "سريع", icon: "flash-outline" },
};

const statusMeta: Record<
  QuizStatus,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"]; icon: AppIconName }
> = {
  draft: { label: "مسودة", tone: "neutral", icon: "create-outline" },
  published: { label: "منشور", tone: "success", icon: "checkmark-circle-outline" },
  archived: { label: "مؤرشف", tone: "warning", icon: "archive-outline" },
};

type QuizCardProps = {
  quiz: QuizListItem;
  onPress?: () => void;
  lastAttemptPercentage?: string | null;
};

export const QuizCard = ({ lastAttemptPercentage, onPress, quiz }: QuizCardProps) => {
  const difficulty = difficultyMeta[quiz.difficulty_level];
  const status = statusMeta[quiz.status];
  const progress =
    lastAttemptPercentage !== null && lastAttemptPercentage !== undefined
      ? parsePercentage(lastAttemptPercentage) / 100
      : null;

  const type = typeMeta[quiz.quiz_type];

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.lg }} variant="elevated">
      <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
        <AppBadge
          icon={<AppIcon color="text.secondary" name={status.icon} size={13} />}
          label={status.label}
          tone={status.tone}
        />
        <AppBadge label={difficulty.label} tone={difficulty.tone} />
        <AppBadge
          icon={<AppIcon color="brand.blue" name={type.icon} size={13} />}
          label={type.label}
          tone="blue"
        />
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" weight="bold">
          {quiz.title}
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          {quiz.subject.name}
        </AppText>
        <AppText color="text.muted" variant="caption">
          {quiz.topic || ui("بدون موضوع محدد")}
        </AppText>
      </View>

      <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.secondary" name="help-circle-outline" size={14} />
          <AppText color="text.secondary" variant="bodySmall">
            {quiz.questions_count}{" "}{ui("أسئلة")}</AppText>
        </View>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.secondary" name="time-outline" size={14} />
          <AppText color="text.secondary" variant="bodySmall">
            {quiz.time_limit_minutes ? formatMinutes(quiz.time_limit_minutes) : ui("بدون وقت محدد")}
          </AppText>
        </View>
      </View>

      {progress !== null ? (
        <View style={{ gap: spacing.sm }}>
          <View
            style={{
              flexDirection: getDirectionalRow(),
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
            }}
          >
            <AppText color="text.secondary" variant="caption">{ui("آخر نتيجة")}</AppText>
            <AppText color="brand.primary" variant="caption" weight="semiBold">
              {formatPercentage(lastAttemptPercentage)}
            </AppText>
          </View>
          <AppProgressBar progress={progress} tone="blue" />
        </View>
      ) : null}
    </AppCard>
  );
};
