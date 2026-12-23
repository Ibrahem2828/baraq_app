import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppProgressBar,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatPercentage, parsePercentage } from "../../../utils/formatters";
import { useQuizResultQuery } from "../api/quizzesQueries";
import { formatScore } from "../utils/formatScore";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { useImportMistakesMutation } from "../../mistakes/api/mistakesQueries";
import { StudyAidNotice } from "../../studyReference/components/StudyAidNotice";

const HIGH_SCORE_THRESHOLD = 80;

type Props = NativeStackScreenProps<AppStackParamList, "QuizResult">;

export const QuizResultScreen = ({ navigation, route }: Props) => {
  const { attemptId } = route.params;
  const resultQuery = useQuizResultQuery(attemptId);
  const importMutation = useImportMistakesMutation();

  if (resultQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل النتيجة..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (resultQuery.isError || !resultQuery.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={resultQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => void resultQuery.refetch()}
          title="فشل تحميل النتيجة"
        />
      </AppShell>
    );
  }

  const result = resultQuery.data;
  const percentage = parsePercentage(result.percentage);
  const isHighScore = percentage >= HIGH_SCORE_THRESHOLD;

  // Mistakes and unanswered questions come first: that is what the student acts on.
  const needsReview = result.answers.filter((answer) => !answer.is_correct);
  const answeredCorrectly = result.answers.filter((answer) => answer.is_correct);

  const renderAnswer = (answer: (typeof result.answers)[number]) => {
    const given = answer.selected_choice?.text ?? (answer.text_answer || null);

    return (
      <AppCard key={answer.question_id} style={{ gap: spacing.sm }} variant="default">
        <AppText variant="title" weight="semiBold">
          {answer.text}
        </AppText>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon
            color={answer.is_correct ? "semantic.success" : "semantic.error"}
            name={answer.is_correct ? "checkmark-circle-outline" : "close-circle-outline"}
            size={16}
          />
          <AppText color={answer.is_correct ? "semantic.success" : "semantic.error"} variant="bodySmall">
            {answer.is_correct ? "إجابة صحيحة" : given ? "إجابة تحتاج مراجعة" : "لم تُجب عن هذا السؤال"}
          </AppText>
        </View>
        {given ? (
          <AppText color="text.secondary" variant="bodySmall">
            إجابتك: {given}
          </AppText>
        ) : null}
        {!answer.is_correct ? (
          <AppText color="text.secondary" variant="bodySmall">
            الإجابة الصحيحة: {answer.correct_choice?.text ?? "غير متاحة"}
          </AppText>
        ) : null}
        {answer.explanation ? (
          <AppText color="text.secondary" variant="caption">
            {answer.explanation}
          </AppText>
        ) : null}
      </AppCard>
    );
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <StudyAidNotice />
        <AppSuccessState
          compact
          description={formatScore(result.attempt.score, result.attempt.max_score)}
          imageSource={assets.success.quizCompleted}
          title={formatPercentage(result.percentage)}
        />

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            {isHighScore ? <AppIcon color="brand.gold" name="trophy" size={18} /> : null}
            <AppText variant="title" weight="bold">
              {isHighScore ? "نتيجة ممتازة!" : "ملخص النتيجة"}
            </AppText>
          </View>
          <AppProgressBar
            progress={percentage / 100}
            tone={isHighScore ? "gold" : "blue"}
          />
        </AppCard>

        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="semantic.success" name="checkmark-circle-outline" size={16} />
            <AppText color="text.secondary" variant="bodySmall">
              صحيحة: {result.correct_answers_count}
            </AppText>
          </View>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="semantic.error" name="close-circle-outline" size={16} />
            <AppText color="text.secondary" variant="bodySmall">
              خاطئة: {result.wrong_answers_count}
            </AppText>
          </View>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="text.muted" name="help-circle-outline" size={16} />
            <AppText color="text.secondary" variant="bodySmall">
              بدون إجابة: {result.unanswered_count}
            </AppText>
          </View>
        </AppCard>

        {result.recommendations.length > 0 ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <BaraqSectionHeader showThread={false} title="توصيات" />
            {result.recommendations.map((recommendation, index) => (
              <View
                key={`${recommendation}-${index}`}
                style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}
              >
                <AppIcon color="brand.gold" name="bulb-outline" size={16} />
                <AppText color="text.secondary" style={{ flex: 1 }} variant="bodySmall">
                  {recommendation}
                </AppText>
              </View>
            ))}
          </AppCard>
        ) : null}

        {needsReview.length > 0 ? (
          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader showThread={false} title={`أسئلة تحتاج مراجعة (${needsReview.length})`} />
            {needsReview.map((answer) => renderAnswer(answer))}
          </View>
        ) : null}

        {answeredCorrectly.length > 0 ? (
          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader showThread={false} title={`إجابات صحيحة (${answeredCorrectly.length})`} />
            {answeredCorrectly.map((answer) => renderAnswer(answer))}
          </View>
        ) : null}

        {result.wrong_answers_count > 0 ? (
          <View style={{ gap: spacing.sm }}>
            {importMutation.isSuccess ? (
              <>
                <AppText accessibilityLiveRegion="polite" variant="bodySmall" weight="semiBold">
                  {importMutation.data.length > 0
                    ? `أُضيف ${importMutation.data.length} ${importMutation.data.length === 1 ? "سؤال" : "أسئلة"} إلى دفتر أخطائك.`
                    : "أخطاء هذا الاختبار موجودة بالفعل في دفتر أخطائك."}
                </AppText>
                <AppButton
                  fullWidth
                  onPress={() => navigation.navigate("MistakesNotebook")}
                  title="افتح دفتر أخطائي"
                  variant="secondary"
                />
              </>
            ) : (
              <>
                <AppButton
                  fullWidth
                  leftIcon={<AppIcon color="brand.primary" name="albums-outline" size={18} />}
                  loading={importMutation.isPending}
                  onPress={() => importMutation.mutate(attemptId)}
                  testID="import-mistakes"
                  title="أضف أخطاء هذا الاختبار إلى دفتر أخطائي"
                  variant="secondary"
                />
                {importMutation.isError ? (
                  <AppText accessibilityRole="alert" color="semantic.error" variant="bodySmall">
                    تعذّرت الإضافة. حاول مجددًا.
                  </AppText>
                ) : null}
              </>
            )}
          </View>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="list-outline" size={18} />}
            onPress={() => navigateToTab(navigation, "Quizzes")}
            title="العودة للاختبارات"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="brand.primary" name="repeat-outline" size={18} />}
            onPress={() => navigation.navigate("QuizDetails", { quizId: result.quiz.id })}
            title="أعد هذا الاختبار"
            variant="secondary"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="brand.primary" name="add-circle-outline" size={18} />}
            onPress={() => navigation.navigate("AITaskForm", { character: "fahes" })}
            title="إنشاء اختبار جديد"
            variant="secondary"
          />
          <AppButton fullWidth onPress={() => navigateToTab(navigation, "Home")} title="العودة للرئيسية" variant="ghost" />
        </View>
      </View>
    </AppShell>
  );
};
