import React from "react";
import { View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppErrorState } from "../../../components/ui";
import { isCharacterAvailable } from "../../../config/featureFlags";
import { useAuth } from "../../../hooks/useAuth";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { ReviewEntryCard } from "../../mistakes/components/ReviewEntryCard";
import { useQuizAttemptsQuery, useQuizzesQuery } from "../../quizzes/api/quizzesQueries";
import { useRecommendationsQuery } from "../../recommendations/api/recommendationsQueries";
import { useStudyPlansQuery, useTodayPlanQuery } from "../../studyPlans/api/studyPlansQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import {
  AdviceSection,
  ContinueSection,
  HealthStudySection,
  HomeHeader,
  HomeSkeleton,
  NewUserStart,
  QuickStart,
  SetupPrompt,
  TodaySection,
} from "../components";
import { useLatestActiveAIJob } from "../hooks/useLatestActiveAIJob";
import { useTodayTaskActions } from "../hooks/useTodayTaskActions";
import { isHealthFaculty } from "../../profile/utils/studentType";
import { firstNameOf, greetingFor, resolveHomeMode } from "../utils/homeState";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

const TODAY_TASK_LIMIT = 3;

const kholasaAvailable = isCharacterAvailable("kholasa");
const khotaAvailable = isCharacterAvailable("khota");
const fahesAvailable = isCharacterAvailable("fahes");
const rasheedAvailable = isCharacterAvailable("rasheed");

export const HomeScreen = ({ navigation }: Props) => {
  const { studentProfile, user } = useAuth();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const todayPlanQuery = useTodayPlanQuery();
  const studyPlansQuery = useStudyPlansQuery({ page_size: 1, ordering: "-created_at" });
  const quizzesQuery = useQuizzesQuery({ page_size: 1, ordering: "-created_at" });
  const attemptsQuery = useQuizAttemptsQuery({ status: "in_progress", page_size: 1, ordering: "-started_at" });
  const recommendationsQuery = useRecommendationsQuery();
  const activeJob = useLatestActiveAIJob();
  const taskActions = useTodayTaskActions();

  const mode = resolveHomeMode(
    {
      isLoading: studyPlansQuery.isLoading,
      isError: studyPlansQuery.isError,
      count: studyPlansQuery.data?.count,
    },
    {
      isLoading: quizzesQuery.isLoading,
      isError: quizzesQuery.isError,
      count: quizzesQuery.data?.count,
    },
  );

  const todayPlan = todayPlanQuery.data;
  const todayTasks = todayPlan?.tasks.slice(0, TODAY_TASK_LIMIT) ?? [];
  const todayTotal = todayPlan?.summary.total_tasks ?? 0;
  const inProgressAttempt = attemptsQuery.data?.results[0];
  const latestAdvice = [...(recommendationsQuery.data?.results ?? [])].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  )[0];
  const subjectsCount = userSubjectsQuery.data?.count ?? userSubjectsQuery.data?.results.length ?? 0;
  const hasNoSubjects =
    !userSubjectsQuery.isLoading && !userSubjectsQuery.isError && subjectsCount === 0;
  const hasIncompleteProfile = !studentProfile || studentProfile.is_setup_completed === false;
  const name = firstNameOf(user?.full_name);
  const isHealthStudent = isHealthFaculty(studentProfile?.faculty);

  const attemptToContinue =
    fahesAvailable && inProgressAttempt
      ? {
          title: inProgressAttempt.quiz.title,
          onContinue: () =>
            navigation.navigate("QuizSolve", {
              attemptId: inProgressAttempt.id,
              quizId: inProgressAttempt.quiz.id,
            }),
        }
      : undefined;
  const jobToContinue = activeJob
    ? {
        taskType: activeJob.task_type,
        onOpen: () => navigation.navigate("AIJobProgress", { jobId: activeJob.public_id }),
      }
    : undefined;

  const subtitle =
    mode === "new"
      ? "ابدأ برفع أول ملف دراسي، ونلخّصه ونبني منه خطتك."
      : todayTotal > 0
        ? `لديك ${todayTotal} من المهام اليوم.`
        : "خطوة صغيرة اليوم تكفي.";

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <HomeHeader greeting={greetingFor(name)} subtitle={subtitle} />

        {hasIncompleteProfile || hasNoSubjects ? (
          <SetupPrompt
            missingSubjects={hasNoSubjects}
            onPress={() => navigation.navigate(hasNoSubjects ? "SubjectsSelection" : "ProfileSetup")}
          />
        ) : null}

        {isHealthStudent ? (
          <HealthStudySection
            onOpenExams={() => navigation.navigate("Exams")}
            onOpenReference={() => navigation.navigate("StudyReference")}
          />
        ) : null}

        {mode === "returning" || isHealthStudent ? (
          <ReviewEntryCard
            onOpenNotebook={() => navigation.navigate("MistakesNotebook")}
            onOpenReview={() => navigation.navigate("ReviewToday")}
          />
        ) : null}

        {mode === "loading" ? <HomeSkeleton cards={3} label="جاري تحميل الرئيسية..." /> : null}

        {mode === "unknown" ? (
          <AppErrorState
            description="تعذر معرفة حالة خططك واختباراتك الآن. تحقق من الاتصال وحاول مرة أخرى."
            imageSource={assets.empty.apiError}
            onAction={() => {
              void studyPlansQuery.refetch();
              void quizzesQuery.refetch();
            }}
            title="تعذر تحميل الرئيسية"
          />
        ) : null}

        {mode === "new" ? (
          <NewUserStart
            onUpload={() => navigation.navigate("SourceUpload")}
            showAdvicePlaceholder={rasheedAvailable}
          />
        ) : null}

        {mode === "returning" ? (
          <>
            <TodaySection
              error={todayPlanQuery.isError ? todayPlanQuery.error : null}
              feedback={taskActions.feedback}
              isLoading={todayPlanQuery.isLoading}
              isPending={taskActions.isPending}
              onCreatePlan={() => navigation.navigate("Khota")}
              onOpenAll={() => navigation.navigate("TodayTasks")}
              onOpenTask={(task) =>
                navigation.navigate("StudyTaskDetails", { taskId: task.id, planId: task.plan.id })
              }
              onRetry={() => void todayPlanQuery.refetch()}
              onRun={(task, action, message) => void taskActions.run(task, action, message)}
              tasks={todayTasks}
            />

            {attemptToContinue || jobToContinue ? (
              <ContinueSection attempt={attemptToContinue} job={jobToContinue} />
            ) : null}

            {rasheedAvailable ? (
              <AdviceSection
                advice={
                  latestAdvice
                    ? { title: latestAdvice.title, nextAction: latestAdvice.next_best_action }
                    : undefined
                }
                error={recommendationsQuery.isError ? recommendationsQuery.error : null}
                isLoading={recommendationsQuery.isLoading}
                onOpen={() =>
                  latestAdvice &&
                  navigation.navigate("RecommendationDetails", { recommendationId: latestAdvice.id })
                }
                onRetry={() => void recommendationsQuery.refetch()}
              />
            ) : null}

            <QuickStart
              fahes={fahesAvailable}
              khota={khotaAvailable}
              kholasa={kholasaAvailable}
              onLibrary={() => navigateToTab(navigation, "Library")}
              onPlan={() => navigation.navigate("Khota")}
              onQuiz={() => navigation.navigate("AITaskForm", { character: "fahes" })}
              onSummary={() => navigation.navigate("Kholasa")}
              onUpload={() => navigation.navigate("SourceUpload")}
            />
          </>
        ) : null}
      </View>
    </AppShell>
  );
};
