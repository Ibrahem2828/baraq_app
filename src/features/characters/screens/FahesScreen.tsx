import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import { AppButton, AppEmptyState, AppErrorState, AppLoading } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useQuizzesQuery } from "../../quizzes/api/quizzesQueries";
import { QuizCard } from "../../quizzes/components";
import { CharacterActionCard } from "../components/CharacterActionCard";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Fahes">;

export const FahesScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const quizzesQuery = useQuizzesQuery({
    page_size: 3,
    ordering: "-created_at",
  });

  const quizzes = quizzesQuery.data?.results ?? [];
  const accentColor = colors.characters.fahes;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={accentColor}
          description="أنا فاحص، أساعدك في اختبار فهمك."
          imageSource={assets.characters.fahes.quiz}
          name="فاحص"
          role="الاختبارات والمراجعة"
          statusLabel="متاح"
          title="اختبر فهمك بسرعة"
        />

        <View style={{ gap: spacing.md }}>
          <FadeInView delay={0}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel="اختباراتي"
              description="استعرض الاختبارات الحالية وابدأ أي محاولة جاهزة."
              icon="reader-outline"
              onPress={() => navigation.navigate("QuizList")}
              title="سجل الاختبارات"
            />
          </FadeInView>
          <FadeInView delay={60}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel="إنشاء اختبار"
              description="ابدأ اختبارًا جديدًا اعتمادًا على المواد المختارة."
              icon="add-circle-outline"
              onPress={() => navigation.navigate("QuizCreate")}
              title="اختبار جديد"
            />
          </FadeInView>
          <FadeInView delay={120}>
            <CharacterActionCard
              accentColor={accentColor}
              actionLabel="اختيار من مكتبتي"
              description="أنشئ اختبارًا من مجلد دراسي كامل من شاشة المكتبة."
              icon="folder-open-outline"
              onPress={() => navigation.navigate("Sources")}
              title="أنشئ اختبارًا من مجلد دراسي"
            />
          </FadeInView>
        </View>

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader
            action={
              <AppButton
                onPress={() => navigation.navigate("QuizList")}
                size="sm"
                title="عرض الكل"
                variant="ghost"
              />
            }
            title="آخر الاختبارات"
          />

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
              {quizzes.map((quiz, index) => (
                <FadeInView key={quiz.id} delay={index * 60}>
                  <QuizCard
                    onPress={() => navigation.navigate("QuizDetails", { quizId: quiz.id })}
                    quiz={quiz}
                  />
                </FadeInView>
              ))}
            </View>
          )}
        </View>
      </View>
    </AppShell>
  );
};
