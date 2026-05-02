import React from "react";
import { View } from "react-native";

import { spacing } from "../../theme";
import { AppBadge, AppCard, AppText } from "../ui";

type Difficulty = "easy" | "medium" | "hard";

type QuizMiniCardProps = {
  title: string;
  subjectName: string;
  questionsCount: number;
  difficulty: Difficulty;
  onPress?: () => void;
};

const difficultyMap: Record<Difficulty, { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }> = {
  easy: { label: "سهل", tone: "green" },
  medium: { label: "متوسط", tone: "gold" },
  hard: { label: "صعب", tone: "red" },
};

export const QuizMiniCard = ({
  difficulty,
  onPress,
  questionsCount,
  subjectName,
  title,
}: QuizMiniCardProps) => {
  const meta = difficultyMap[difficulty];

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.md }} variant="elevated">
      <View style={{ gap: spacing.sm }}>
        <AppBadge label={meta.label} tone={meta.tone} />
        <AppText variant="title" weight="semiBold">
          {title}
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          {subjectName}
        </AppText>
      </View>
      <AppText color="text.muted" variant="caption">
        {questionsCount} سؤال
      </AppText>
    </AppCard>
  );
};
