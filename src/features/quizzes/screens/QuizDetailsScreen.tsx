import { ui } from "../../../config/language";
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
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import type { AppIconName } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { replaceTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { formatMinutes, formatPercentage } from "../../../utils/formatters";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useQuizDetailQuery, useStartQuizAttemptMutation } from "../api/quizzesQueries";
import { getQuizStartBlockedReason } from "../utils/quizStart";
import type { DifficultyLevel, QuizStatus, QuizType } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "QuizDetails">;

const difficultyMeta: Record<
  DifficultyLevel,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  easy: { label: "سهل", tone: "green" },
  medium: { label: "متوسط", tone: "gold" },
  hard: { label: "صعب", tone: "red" },
};

// The backend sends the status as an English word; the student reads Arabic.
const quizStatusLabels: Record<QuizStatus, string> = {
  draft: "مسودة",
  published: "منشور",
  archived: "مؤرشف",
};

const quizTypeMeta: Record<QuizType, { label: string; icon: AppIconName }> = {
  practice: { label: "تدريب", icon: "school-outline" },
  exam: { label: "اختبار", icon: "document-text-outline" },
  quick: { label: "سريع", icon: "flash-outline" },
};

export const QuizDetailsScreen = ({ navigation, route }: Props) => {
  const { colors } = useAppTheme();
  const { quizId } = route.params;
  const quizQuery = useQuizDetailQuery(quizId);
  const startAttemptMutation = useStartQuizAttemptMutation();

  const startQuiz = async () => {
    try {
      const response = await startAttemptMutation.mutateAsync({ quizId });
      replaceTo(navigation, "QuizSolve", {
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
        <AppLoading label={ui("جاري تحميل الاختبار...")} size="large" style={{ flex: 1 }} />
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
          title={ui("فشل تحميل تفاصيل الاختبار")}
        />
      </AppShell>
    );
  }

  const quiz = quizQuery.data;
  const startBlockedReason = getQuizStartBlockedReason(quiz);
  const difficulty = difficultyMeta[quiz.difficulty_level];
  const type = quizTypeMeta[quiz.quiz_type];

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.fahes}
          description={ui("لن تظهر الإجابات الصحيحة قبل إنهاء المحاولة.")}
          imageSource={assets.characters.fahes.thinking}
          name={ui("فاحص")}
          role={ui("الاختبارات والمراجعة")}
          statusLabel={ui("متاح")}
          statusTone="blue"
          title={ui("استعد لاختبار جديد")}
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge label={difficulty.label} tone={difficulty.tone} />
            <AppBadge
              icon={<AppIcon color="brand.blue" name={type.icon} size={13} />}
              label={type.label}
              tone="blue"
            />
            <AppBadge label={quizStatusLabels[quiz.status] ?? quiz.status} tone="neutral" />
          </View>

          <View style={{ gap: spacing.xs }}>
            <AppText variant="h2" weight="bold">
              {quiz.title}
            </AppText>
            <AppText color="text.secondary" variant="body">
              {quiz.subject.name}
            </AppText>
            <AppText color="text.muted" variant="caption">
              {quiz.topic || ui("بدون موضوع محدد")}
            </AppText>
          </View>

          <AppText color="text.secondary" variant="bodySmall">
            {quiz.description}
          </AppText>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <BaraqSectionHeader showThread={false} title={ui("تفاصيل الاختبار")} />

          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="text.secondary" name="help-circle-outline" size={16} />
            <AppText color="text.secondary" variant="bodySmall">{ui("عدد الأسئلة:")}{" "}{quiz.questions_count}
            </AppText>
          </View>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="text.secondary" name="time-outline" size={16} />
            <AppText color="text.secondary" variant="bodySmall">{ui("الوقت:")}{" "}{quiz.time_limit_minutes ? formatMinutes(quiz.time_limit_minutes) : ui("بدون وقت محدد")}
            </AppText>
          </View>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="text.secondary" name="repeat-outline" size={16} />
            <AppText color="text.secondary" variant="bodySmall">{ui("عدد المحاولات السابقة:")}{" "}{quiz.attempts_count}
            </AppText>
          </View>
          {quiz.last_attempt ? (
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
              <AppIcon color="brand.gold" name="trophy-outline" size={16} />
              <AppText color="text.secondary" variant="bodySmall">{ui("آخر نتيجة:")}{" "}{formatPercentage(quiz.last_attempt.percentage)}
              </AppText>
            </View>
          ) : null}
        </AppCard>

        {startAttemptMutation.error ? (
          <AppText color="semantic.error" variant="bodySmall">
            {startAttemptMutation.error.message || ui("تعذر بدء الاختبار")}
          </AppText>
        ) : null}

        {startBlockedReason ? (
          <AppText color="text.secondary" variant="bodySmall">
            {startBlockedReason}
          </AppText>
        ) : null}

        <AppButton
          disabled={startBlockedReason !== null}
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="play-outline" size={18} />}
          loading={startAttemptMutation.isPending}
          onPress={startQuiz}
          title={ui("ابدأ الاختبار")}
        />
      </View>
    </AppShell>
  );
};
