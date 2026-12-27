import { ui , uiFormat } from "../../../config/language";
import { CompanionHeading } from "../../characters/components/CompanionRail";
import React, { useState } from "react";
import { RefreshControl, View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { FadeInView } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import type { AppIconName } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { useQuizzesQuery } from "../api/quizzesQueries";
import { QuizCard } from "../components";
import type { QuizType } from "../types";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

type QuizTypeFilter = "all" | QuizType;

const quizTypeFilters: { label: string; value: QuizTypeFilter; icon: AppIconName }[] = [
  { label: "الكل", value: "all", icon: "apps-outline" },
  { label: "تدريب", value: "practice", icon: "school-outline" },
  { label: "اختبار", value: "exam", icon: "document-text-outline" },
  { label: "سريع", value: "quick", icon: "flash-outline" },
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
    <AppShell
      backgroundColor="surface.background"
      refreshControl={
        <RefreshControl onRefresh={() => void quizzesQuery.refetch()} refreshing={quizzesQuery.isRefetching} />
      }
      scroll
    >
      <View style={{ gap: spacing["2xl"] }}>
        <CompanionHeading character="fahes" title={ui("اختبارات فاحص")} />

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
          onPress={() => navigateTo(navigation, "AITaskForm", { character: "fahes" })}
          title={ui("إنشاء اختبار")}
        />

        <View style={{ gap: spacing.sm }}>
          <AppText variant="title" weight="bold">{ui("نوع الاختبار")}</AppText>
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            {quizTypeFilters.map((filter) => (
              <AppChip
                key={filter.value}
                label={filter.label}
                leftIcon={
                  <AppIcon
                    color={quizType === filter.value ? "brand.primary" : "text.secondary"}
                    name={filter.icon}
                    size={14}
                  />
                }
                onPress={() => setQuizType(filter.value)}
                selected={quizType === filter.value}
              />
            ))}
          </View>
        </View>

        {quizzesQuery.isLoading ? (
          <AppLoading label={ui("جاري تحميل الاختبارات...")} size="large" />
        ) : quizzesQuery.isError ? (
          <AppErrorState
            description={quizzesQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void quizzesQuery.refetch()}
            title={ui("فشل تحميل الاختبارات")}
          />
        ) : quizzes.length === 0 ? (
          <AppEmptyState
            actionLabel={ui("إنشاء اختبار")}
            description={ui("ابدأ باختبار بسيط لمادة واحدة ثم جرّب الحل والنتيجة.")}
            imageSource={assets.empty.quizzes}
            onAction={() => navigateTo(navigation, "AITaskForm", { character: "fahes" })}
            title={ui("لا توجد اختبارات بعد")}
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader
              description={uiFormat("{0} اختبار متاح", quizzes.length)}
              showThread={false}
              title={ui("اختباراتي")}
            />
            {quizzes.map((quiz, index) => (
              <FadeInView delay={index * 60} fromY={12} key={quiz.id}>
                <QuizCard
                  onPress={() => navigateTo(navigation, "QuizDetails", { quizId: quiz.id })}
                  quiz={quiz}
                />
              </FadeInView>
            ))}
          </View>
        )}
      </View>
    </AppShell>
  );
};
