import { isCharacterAvailable } from "../../../config/featureFlags";
import { useQuizAttemptsQuery, useQuizzesQuery } from "../../quizzes/api/quizzesQueries";
import { useRecommendationsQuery } from "../../recommendations/api/recommendationsQueries";
import { useStudyPlansQuery, useTodayPlanQuery } from "../../studyPlans/api/studyPlansQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { resolveHomeMode } from "../utils/homeState";
import { useLatestActiveAIJob } from "./useLatestActiveAIJob";
import { useTodayTaskActions } from "./useTodayTaskActions";

const TODAY_TASK_LIMIT = 3;

/**
 * Data orchestration for the home screen. Character-specific queries are gated
 * on the student roster so off-roster features never fire network requests.
 */
export const useHomeDashboard = () => {
  const kholasaAvailable = isCharacterAvailable("kholasa");
  const khotaAvailable = isCharacterAvailable("khota");
  const fahesAvailable = isCharacterAvailable("fahes");
  const rasheedAvailable = isCharacterAvailable("rasheed");

  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const todayPlanQuery = useTodayPlanQuery();
  const studyPlansQuery = useStudyPlansQuery({ page_size: 1, ordering: "-created_at" });
  const quizzesQuery = useQuizzesQuery(
    { page_size: 1, ordering: "-created_at" },
    { enabled: fahesAvailable },
  );
  const attemptsQuery = useQuizAttemptsQuery(
    { status: "in_progress", page_size: 1, ordering: "-started_at" },
    { enabled: fahesAvailable },
  );
  const recommendationsQuery = useRecommendationsQuery({ enabled: rasheedAvailable });
  const activeJob = useLatestActiveAIJob();
  const taskActions = useTodayTaskActions();

  const mode = resolveHomeMode(
    {
      isLoading: studyPlansQuery.isLoading,
      isError: studyPlansQuery.isError,
      count: studyPlansQuery.data?.count,
    },
    fahesAvailable
      ? {
          isLoading: quizzesQuery.isLoading,
          isError: quizzesQuery.isError,
          count: quizzesQuery.data?.count,
        }
      : { isLoading: false, isError: false, count: 0 },
  );

  const todayPlan = todayPlanQuery.data;
  const todayTasks = todayPlan?.tasks.slice(0, TODAY_TASK_LIMIT) ?? [];
  const todayTotal = todayPlan?.summary.total_tasks ?? 0;
  const inProgressAttempt = fahesAvailable ? attemptsQuery.data?.results[0] : undefined;
  const latestAdvice = rasheedAvailable
    ? [...(recommendationsQuery.data?.results ?? [])].sort((a, b) =>
        b.created_at.localeCompare(a.created_at),
      )[0]
    : undefined;
  const subjectsCount =
    userSubjectsQuery.data?.count ?? userSubjectsQuery.data?.results.length ?? 0;
  const hasNoSubjects =
    !userSubjectsQuery.isLoading && !userSubjectsQuery.isError && subjectsCount === 0;

  return {
    mode,
    characters: {
      kholasa: kholasaAvailable,
      khota: khotaAvailable,
      fahes: fahesAvailable,
      rasheed: rasheedAvailable,
    },
    today: {
      tasks: todayTasks,
      total: todayTotal,
      error: todayPlanQuery.isError ? todayPlanQuery.error : null,
      isLoading: todayPlanQuery.isLoading,
      refetch: todayPlanQuery.refetch,
    },
    advice: {
      latest: latestAdvice,
      error: rasheedAvailable && recommendationsQuery.isError ? recommendationsQuery.error : null,
      isLoading: rasheedAvailable && recommendationsQuery.isLoading,
      refetch: recommendationsQuery.refetch,
    },
    inProgressAttempt,
    activeJob,
    taskActions,
    hasNoSubjects,
    retryMode: () => {
      void studyPlansQuery.refetch();
      void quizzesQuery.refetch();
    },
  };
};
