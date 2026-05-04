import React from "react";
import { ImageBackground, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { formatPercentage } from "../../../utils/formatters";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useQuizResultQuery } from "../api/quizzesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "QuizResult">;

export const QuizResultScreen = ({ navigation, route }: Props) => {
  const { attemptId } = route.params;
  const resultQuery = useQuizResultQuery(attemptId);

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

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <ImageBackground
          imageStyle={{ borderRadius: 28 }}
          resizeMode="cover"
          source={assets.backgrounds.resultCelebration}
          style={{ overflow: "hidden", borderRadius: 28, padding: spacing.md }}
        >
          <CharacterHeroCard
            accentColor="#1B8EF3"
            description="راجع أخطاءك أولًا، ثم أعد الاختبار أو أنشئ واحدًا جديدًا."
            imageSource={assets.characters.fahes.success}
            name="فاحص"
            role="الاختبارات والمراجعة"
            statusLabel="متاح"
            title="نتيجتك جاهزة"
          />
        </ImageBackground>

        <AppSuccessState
          action={{
            label: "العودة للاختبارات",
            onPress: () => navigation.navigate("QuizList"),
            variant: "secondary",
          }}
          description={`${result.attempt.score} / ${result.attempt.max_score}`}
          imageSource={assets.success.quizCompleted}
          title={formatPercentage(result.percentage)}
        />

        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <AppText color="text.secondary" variant="bodySmall">
            صحيحة: {result.correct_answers_count}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            خاطئة: {result.wrong_answers_count}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            بدون إجابة: {result.unanswered_count}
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
    </AppShell>
  );
};
