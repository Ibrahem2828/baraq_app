import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useQuizzesQuery } from "../../quizzes/api/quizzesQueries";
import { QuizCard } from "../../quizzes/components";
import { CharacterActionCard } from "../components/CharacterActionCard";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Fahes">;

export const FahesScreen = ({ navigation }: Props) => {
  const quizzesQuery = useQuizzesQuery({
    page_size: 3,
    ordering: "-created_at",
  });

  const quizzes = quizzesQuery.data?.results ?? [];

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#1B8EF3"
          description="أنا فاحص، أساعدك في اختبار فهمك."
          imageSource={assets.characters.fahes.quiz}
          name="فاحص"
          role="الاختبارات والمراجعة"
          statusLabel="متاح"
          title="اختبر فهمك بسرعة"
        />

        <View style={{ gap: spacing.md }}>
          <CharacterActionCard
            actionLabel="اختباراتي"
            description="استعرض الاختبارات الحالية وابدأ أي محاولة جاهزة."
            onPress={() => navigation.navigate("QuizList")}
            title="سجل الاختبارات"
          />
          <CharacterActionCard
            actionLabel="إنشاء اختبار"
            description="ابدأ اختبارًا جديدًا اعتمادًا على المواد المختارة."
            onPress={() => navigation.navigate("QuizCreate")}
            title="اختبار جديد"
          />
          <CharacterActionCard
            actionLabel="اختيار مصدر"
            description="اختر مصدرًا محفوظًا ليحاول فاحص تجهيز اختبار مناسب منه."
            onPress={() => navigation.navigate("Sources")}
            onSecondaryAction={() => navigation.navigate("SourceUpload")}
            secondaryActionLabel="رفع مصدر"
            title="أنشئ اختبارًا من مصدرك"
          />
        </View>

        <View style={{ gap: spacing.md }}>
          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
            }}
          >
            <AppText variant="title" weight="bold">
              آخر الاختبارات
            </AppText>
            <AppButton
              onPress={() => navigation.navigate("QuizList")}
              size="sm"
              title="عرض الكل"
              variant="ghost"
            />
          </View>

          {quizzesQuery.isLoading ? (
            <AppLoading label="جاري تحميل الاختبارات..." />
          ) : quizzesQuery.isError ? (
            <AppErrorState
              compact
              description={quizzesQuery.error.message}
              imageSource={assets.empty.apiError}
              onAction={() => void quizzesQuery.refetch()}
              title="تعذر تحميل الاختبارات"
            />
          ) : quizzes.length === 0 ? (
            <AppEmptyState
              compact
              actionLabel="إنشاء اختبار"
              description="لا توجد اختبارات بعد. أنشئ اختبارًا بسيطًا لتبدأ."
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
      </View>
    </AppShell>
  );
};
