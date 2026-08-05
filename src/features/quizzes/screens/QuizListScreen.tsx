import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useQuizzesQuery } from "../api/quizzesQueries";
import { QuizCard } from "../components";
import type { QuizType } from "../types";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

type QuizTypeFilter = "all" | QuizType;

const quizTypeFilters: { label: string; value: QuizTypeFilter }[] = [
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
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#1B8EF3"
          description="أنشئ اختبارًا جديدًا أو ابدأ من اختباراتك السابقة عبر فاحص."
          imageSource={assets.characters.fahes.quiz}
          name="فاحص"
          role="الاختبارات والمراجعة"
          statusLabel="متاح"
          title="اختباراتك"
        />

        <AppButton
          fullWidth
          onPress={() => navigation.navigate("QuizCreate")}
          title="إنشاء اختبار"
        />

        <View style={{ gap: spacing.sm }}>
          <AppText variant="title" weight="bold">
            نوع الاختبار
          </AppText>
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
        </View>

        {quizzesQuery.isLoading ? (
          <AppLoading label="جاري تحميل الاختبارات..." size="large" />
        ) : quizzesQuery.isError ? (
          <AppErrorState
            description={quizzesQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void quizzesQuery.refetch()}
            title="فشل تحميل الاختبارات"
          />
        ) : quizzes.length === 0 ? (
          <AppEmptyState
            actionLabel="إنشاء اختبار"
            description="ابدأ باختبار بسيط لمادة واحدة ثم جرّب الحل والنتيجة."
            imageSource={assets.empty.quizzes}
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
    </AppShell>
  );
};
