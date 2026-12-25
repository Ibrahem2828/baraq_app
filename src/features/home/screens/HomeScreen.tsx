import React from "react";
import { View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppErrorState } from "../../../components/ui";
import { useAuth } from "../../../hooks/useAuth";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { ReviewEntryCard } from "../../mistakes/components/ReviewEntryCard";
import { isHealthFaculty } from "../../profile/utils/studentType";
import {
  AdviceSection,
  ComingSoon,
  ContinueSection,
  HealthStudySection,
  HomeHeader,
  HomeSkeleton,
  NewUserStart,
  QuickStart,
  SetupPrompt,
  TodaySection,
} from "../components";
import { useHomeDashboard } from "../hooks/useHomeDashboard";
import { firstNameOf, greetingFor } from "../utils/homeState";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

export const HomeScreen = ({ navigation }: Props) => {
  const { studentProfile, user } = useAuth();
  const {
    mode,
    characters,
    today,
    advice,
    inProgressAttempt,
    activeJob,
    taskActions,
    hasNoSubjects,
    retryMode,
  } = useHomeDashboard();

  const hasIncompleteProfile = !studentProfile || studentProfile.is_setup_completed === false;
  const name = firstNameOf(user?.full_name);
  const isHealthStudent = isHealthFaculty(studentProfile?.faculty);

  const attemptToContinue =
    characters.fahes && inProgressAttempt
      ? {
          title: inProgressAttempt.quiz.title,
          onContinue: () =>
            navigateTo(navigation, "QuizSolve", {
              attemptId: inProgressAttempt.id,
              quizId: inProgressAttempt.quiz.id,
            }),
        }
      : undefined;
  const jobToContinue = activeJob
    ? {
        taskType: activeJob.task_type,
        onOpen: () => navigateTo(navigation, "AIJobProgress", { jobId: activeJob.public_id }),
      }
    : undefined;

  const subtitle =
    mode === "new"
      ? "ابدأ برفع أول ملف دراسي، ونلخّصه ونبني منه خطتك."
      : today.total > 0
        ? `لديك ${today.total} من المهام اليوم.`
        : "خطوة صغيرة اليوم تكفي.";

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <HomeHeader greeting={greetingFor(name)} subtitle={subtitle} />

        {hasIncompleteProfile || hasNoSubjects ? (
          <SetupPrompt
            missingSubjects={hasNoSubjects}
            onPress={() => navigateTo(navigation, hasNoSubjects ? "SubjectsSelection" : "ProfileSetup")}
          />
        ) : null}

        {isHealthStudent ? (
          <HealthStudySection
            onOpenExams={() => navigateTo(navigation, "Exams")}
            onOpenReference={() => navigateTo(navigation, "StudyReference")}
          />
        ) : null}

        {mode === "returning" || isHealthStudent ? (
          <ReviewEntryCard
            onOpenNotebook={() => navigateTo(navigation, "MistakesNotebook")}
            onOpenReview={() => navigateTo(navigation, "ReviewToday")}
          />
        ) : null}

        {mode === "loading" ? <HomeSkeleton cards={3} label="جاري تحميل الرئيسية..." /> : null}

        {mode === "unknown" ? (
          <AppErrorState
            description="تعذر معرفة حالة خططك واختباراتك الآن. تحقق من الاتصال وحاول مرة أخرى."
            imageSource={assets.empty.apiError}
            onAction={retryMode}
            title="تعذر تحميل الرئيسية"
          />
        ) : null}

        {mode === "new" ? (
          <NewUserStart
            onUpload={() => navigateTo(navigation, "SourceUpload")}
            showAdvicePlaceholder={characters.rasheed}
          />
        ) : null}

        {mode === "returning" ? (
          <>
            <TodaySection
              error={today.error}
              feedback={taskActions.feedback}
              isLoading={today.isLoading}
              isPending={taskActions.isPending}
              onCreatePlan={() => navigateTo(navigation, "Khota")}
              onOpenAll={() => navigateTo(navigation, "TodayTasks")}
              onOpenTask={(task) =>
                navigateTo(navigation, "StudyTaskDetails", { taskId: task.id, planId: task.plan.id })
              }
              onRetry={() => void today.refetch()}
              onRun={(task, action, message) => void taskActions.run(task, action, message)}
              tasks={today.tasks}
            />

            {attemptToContinue || jobToContinue ? (
              <ContinueSection attempt={attemptToContinue} job={jobToContinue} />
            ) : null}

            {characters.rasheed ? (
              <AdviceSection
                advice={
                  advice.latest
                    ? { title: advice.latest.title, nextAction: advice.latest.next_best_action }
                    : undefined
                }
                error={advice.error}
                isLoading={advice.isLoading}
                onOpen={() =>
                  advice.latest &&
                  navigateTo(navigation, "RecommendationDetails", {
                    recommendationId: advice.latest.id,
                  })
                }
                onRetry={() => void advice.refetch()}
              />
            ) : null}

            <QuickStart
              fahes={characters.fahes}
              khota={characters.khota}
              kholasa={characters.kholasa}
              onLibrary={() => navigateToTab(navigation, "Library")}
              onPlan={() => navigateTo(navigation, "Khota")}
              onQuiz={() => navigateTo(navigation, "AITaskForm", { character: "fahes" })}
              onSummary={() => navigateTo(navigation, "Kholasa")}
              onUpload={() => navigateTo(navigation, "SourceUpload")}
            />
            <ComingSoon />
          </>
        ) : null}
      </View>
    </AppShell>
  );
};
