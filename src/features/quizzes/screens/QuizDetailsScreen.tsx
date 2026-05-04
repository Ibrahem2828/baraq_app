import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatMinutes, formatPercentage } from "../../../utils/formatters";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useQuizDetailQuery, useStartQuizAttemptMutation } from "../api/quizzesQueries";
import type { DifficultyLevel, QuizType } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "QuizDetails">;

const difficultyMeta: Record<
  DifficultyLevel,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  easy: { label: "سهل", tone: "green" },
  medium: { label: "متوسط", tone: "gold" },
  hard: { label: "صعب", tone: "red" },
};

const quizTypeMeta: Record<QuizType, string> = {
  practice: "تدريب",
  exam: "اختبار",
  quick: "سريع",
};

export const QuizDetailsScreen = ({ navigation, route }: Props) => {
  const { quizId } = route.params;
  const quizQuery = useQuizDetailQuery(quizId);
  const startAttemptMutation = useStartQuizAttemptMutation();

  const startQuiz = async () => {
    try {
      const response = await startAttemptMutation.mutateAsync({ quizId });
      navigation.replace("QuizSolve", {
        attemptId: response.attempt_id,
        quizId,
      });
    } catch {
      // Mutation error is rendered inline.
    }
  };

  if (quizQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل الاختبار..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (quizQuery.isError || !quizQuery.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={quizQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => void quizQuery.refetch()}
          title="فشل تحميل تفاصيل الاختبار"
        />
      </AppShell>
    );
  }

  const quiz = quizQuery.data;
  const difficulty = difficultyMeta[quiz.difficulty_level];

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#1B8EF3"
          description="لن تظهر الإجابات الصحيحة قبل إنهاء المحاولة."
          imageSource={assets.characters.fahes.thinking}
          name="فاحص"
          role="الاختبارات والمراجعة"
          statusLabel="متاح"
          title="استعد لاختبار جديد"
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge label={difficulty.label} tone={difficulty.tone} />
            <AppBadge label={quizTypeMeta[quiz.quiz_type]} tone="blue" />
            <AppBadge label={quiz.status} tone="neutral" />
          </View>

          <View style={{ gap: spacing.xs }}>
            <AppText variant="h2" weight="bold">
              {quiz.title}
            </AppText>
            <AppText color="text.secondary" variant="body">
              {quiz.subject.name}
            </AppText>
            <AppText color="text.muted" variant="caption">
              {quiz.topic || "بدون موضوع محدد"}
            </AppText>
          </View>

          <AppText color="text.secondary" variant="bodySmall">
            {quiz.description}
          </AppText>
        </AppCard>

        <AppCard style={{ gap: spacing.sm }} variant="default">
          <AppText color="text.secondary" variant="bodySmall">
            عدد الأسئلة: {quiz.questions_count}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الوقت: {quiz.time_limit_minutes ? formatMinutes(quiz.time_limit_minutes) : "بدون وقت محدد"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            عدد المحاولات السابقة: {quiz.attempts_count}
          </AppText>
          {quiz.last_attempt ? (
            <AppText color="text.secondary" variant="bodySmall">
              آخر نتيجة: {formatPercentage(quiz.last_attempt.percentage)}
            </AppText>
          ) : null}
        </AppCard>

        {startAttemptMutation.error ? (
          <AppText color="semantic.error" variant="bodySmall">
            {startAttemptMutation.error.message || "تعذر بدء الاختبار"}
          </AppText>
        ) : null}

        <AppButton
          fullWidth
          loading={startAttemptMutation.isPending}
          onPress={startQuiz}
          title="ابدأ الاختبار"
        />
      </View>
    </AppShell>
  );
};
