import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { CharacterPlaceholder } from "../../../components/brand";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppLoading,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatPercentage } from "../../../utils/formatters";
import { useQuizResultQuery } from "../api/quizzesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "QuizResult">;

export const QuizResultScreen = ({ navigation, route }: Props) => {
  const { attemptId } = route.params;
  const resultQuery = useQuizResultQuery(attemptId);

  if (resultQuery.isLoading) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جاري تحميل النتيجة..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (resultQuery.isError || !resultQuery.data) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={resultQuery.error?.message}
          onRetry={() => void resultQuery.refetch()}
          title="فشل تحميل النتيجة"
        />
      </AppScreen>
    );
  }

  const result = resultQuery.data;

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterPlaceholder
          accentColor="#1B8EF3"
          characterKey="fahes"
          compact
          subtitle="راجع أخطاءك أولًا، ثم أعد الاختبار أو أنشئ واحدًا جديدًا."
          title="نتيجتك جاهزة"
        />

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="h2" weight="bold">
            {formatPercentage(result.percentage)}
          </AppText>
          <AppText color="text.secondary" variant="body">
            {result.attempt.score} / {result.attempt.max_score}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            صحيحة: {result.correct_answers_count} | خاطئة: {result.wrong_answers_count} | بدون إجابة:{" "}
            {result.unanswered_count}
          </AppText>
        </AppCard>

        {result.recommendations.length > 0 ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <AppText variant="title" weight="bold">
              توصيات
            </AppText>
            {result.recommendations.map((recommendation, index) => (
              <AppText key={`${recommendation}-${index}`} color="text.secondary" variant="bodySmall">
                {index + 1}. {recommendation}
              </AppText>
            ))}
          </AppCard>
        ) : null}

        <View style={{ gap: spacing.md }}>
          {result.answers.map((answer) => (
            <AppCard key={answer.question_id} style={{ gap: spacing.sm }} variant="default">
              <AppText variant="title" weight="semiBold">
                {answer.text}
              </AppText>
              <AppText color={answer.is_correct ? "semantic.success" : "semantic.error"} variant="bodySmall">
                {answer.is_correct ? "إجابة صحيحة" : "إجابة تحتاج مراجعة"}
              </AppText>
              <AppText color="text.secondary" variant="bodySmall">
                إجابتك: {answer.selected_choice?.text ?? answer.text_answer ?? "بدون إجابة"}
              </AppText>
              <AppText color="text.secondary" variant="bodySmall">
                الإجابة الصحيحة: {answer.correct_choice?.text ?? "غير متاحة"}
              </AppText>
              {answer.explanation ? (
                <AppText color="text.secondary" variant="caption">
                  {answer.explanation}
                </AppText>
              ) : null}
            </AppCard>
          ))}
        </View>

        <View style={{ gap: spacing.md }}>
          <AppButton fullWidth onPress={() => navigation.navigate("QuizList")} title="العودة للاختبارات" />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("QuizCreate")}
            title="إنشاء اختبار جديد"
            variant="secondary"
          />
          <AppButton fullWidth onPress={() => navigation.navigate("Home")} title="العودة للرئيسية" variant="ghost" />
        </View>
      </View>
    </AppScreen>
  );
};
