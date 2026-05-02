import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { CharacterPlaceholder } from "../../../components/brand";
import { AppButton, AppChip, AppEmptyState, AppErrorState, AppLoading, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useQuizzesQuery } from "../api/quizzesQueries";
import { QuizCard } from "../components";
import type { QuizType } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "QuizList">;

type QuizTypeFilter = "all" | QuizType;

const quizTypeFilters: Array<{ label: string; value: QuizTypeFilter }> = [
  { label: "الكل", value: "all" },
  { label: "تدريب", value: "practice" },
  { label: "اختبار", value: "exam" },
  { label: "سريع", value: "quick" },
];

export const QuizListScreen = ({ navigation }: Props) => {
  const [quizType, setQuizType] = useState<QuizTypeFilter>("all");

  const quizzesQuery = useQuizzesQuery({
    page_size: 20,
    ordering: "-created_at",
    quiz_type: quizType === "all" ? undefined : quizType,
  });

  const quizzes = quizzesQuery.data?.results ?? [];

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            اختباراتي
          </AppText>
          <AppText color="text.secondary" variant="body">
            أنشئ اختبارًا جديدًا أو ابدأ من اختباراتك السابقة عبر فاحص.
          </AppText>
        </View>

        <CharacterPlaceholder
          characterKey="fahes"
          compact
          subtitle="فاحص يبني اختبارات قصيرة وسريعة ثم يراجع نتيجتك معك."
          title="فاحص جاهز للاختبار"
        />

        <AppButton
          fullWidth
          onPress={() => navigation.navigate("QuizCreate")}
          title="إنشاء اختبار"
        />

        <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
          {quizTypeFilters.map((filter) => (
            <AppChip
              key={filter.value}
              label={filter.label}
              onPress={() => setQuizType(filter.value)}
              selected={quizType === filter.value}
            />
          ))}
        </View>

        {quizzesQuery.isLoading ? (
          <AppLoading label="جاري تحميل الاختبارات..." size="large" />
        ) : quizzesQuery.isError ? (
          <AppErrorState
            message={quizzesQuery.error.message}
            onRetry={() => void quizzesQuery.refetch()}
            title="فشل تحميل الاختبارات"
          />
        ) : quizzes.length === 0 ? (
          <AppEmptyState
            actionLabel="إنشاء اختبار"
            description="ابدأ باختبار بسيط لمادة واحدة ثم جرّب الحل والنتيجة."
            onAction={() => navigation.navigate("QuizCreate")}
            title="لا توجد اختبارات بعد"
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            {quizzes.map((quiz) => (
              <QuizCard
                key={quiz.id}
                onPress={() => navigation.navigate("QuizDetails", { quizId: quiz.id })}
                quiz={quiz}
              />
            ))}
          </View>
        )}
      </View>
    </AppScreen>
  );
};
