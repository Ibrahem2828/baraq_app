import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppProgressBar, AppText } from "../../../components/ui";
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

const typeMeta: Record<QuizType, string> = {
  practice: "تدريب",
  exam: "اختبار",
  quick: "سريع",
};

const statusMeta: Record<
  QuizStatus,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  draft: { label: "مسودة", tone: "neutral" },
  published: { label: "منشور", tone: "success" },
  archived: { label: "مؤرشف", tone: "warning" },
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

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.lg }} variant="elevated">
      <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
        <AppBadge label={status.label} tone={status.tone} />
        <AppBadge label={difficulty.label} tone={difficulty.tone} />
        <AppBadge label={typeMeta[quiz.quiz_type]} tone="blue" />
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" weight="bold">
          {quiz.title}
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          {quiz.subject.name}
        </AppText>
        <AppText color="text.muted" variant="caption">
          {quiz.topic || "بدون موضوع محدد"}
        </AppText>
      </View>

      <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
        <AppText color="text.secondary" variant="bodySmall">
          {quiz.questions_count} أسئلة
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          {quiz.time_limit_minutes ? formatMinutes(quiz.time_limit_minutes) : "بدون وقت محدد"}
        </AppText>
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
            <AppText color="text.secondary" variant="caption">
              آخر نتيجة
            </AppText>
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
