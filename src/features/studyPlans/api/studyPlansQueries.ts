import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import { formatApiDate } from "../../../utils/dates";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  StudyPlanCreateRequest,
  StudyPlanDetail,
  StudyPlanListItem,
  StudyPlanUpdateRequest,
  StudyTask,
  StudyTaskStatusResponse,
  StudyTaskUpdateRequest,
  TodayPlan,
  WeekPlan,
} from "../types";
import {
  completeStudyTaskApi,
  createStudyPlanApi,
  deleteStudyPlanApi,
  getStudyPlanDetailApi,
  getStudyPlansApi,
  getStudyPlanTasksApi,
  getStudyTaskDetailApi,
  getTodayPlanApi,
  getWeekPlanApi,
  reopenStudyTaskApi,
  skipStudyTaskApi,
  StudyPlanTasksParams,
  StudyPlansParams,
  updateStudyPlanApi,
  updateStudyTaskApi,
} from "./studyPlansApi";

type UpdateStudyPlanVariables = {
  id: number;
  payload: StudyPlanUpdateRequest;
};

type TaskMutationVariables = {
  taskId: number;
  planId?: number;
};

type UpdateStudyTaskVariables = TaskMutationVariables & {
  payload: Partial<StudyTaskUpdateRequest>;
};

const invalidateTaskRelatedQueries = async (
  queryClient: ReturnType<typeof useQueryClient>,
  variables: TaskMutationVariables,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan }),
    queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlansBase }),
    queryClient.invalidateQueries({ queryKey: ["weekPlan"] }),
    queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyTask(variables.taskId) }),
    variables.planId
      ? queryClient.invalidateQueries({
          queryKey: studyPlansQueryKeys.studyPlan(variables.planId),
        })
      : Promise.resolve(),
    variables.planId
      ? queryClient.invalidateQueries({
          queryKey: studyPlansQueryKeys.studyPlanTasks(variables.planId),
        })
      : Promise.resolve(),
  ]);
};

export const studyPlansQueryKeys = {
  studyPlansBase: ["studyPlans"] as const,
  studyPlans: (filters?: StudyPlansParams) => ["studyPlans", filters ?? {}] as const,
  studyPlan: (id: number) => ["studyPlan", id] as const,
  studyPlanTasks: (id: number) => ["studyPlanTasks", id] as const,
  studyTask: (id: number) => ["studyTask", id] as const,
  // Prefix used to invalidate every day's entry; the query itself is keyed by
  // the local date so a plan fetched yesterday is not shown as today's.
  todayPlan: ["todayPlan"] as const,
  todayPlanFor: (date: string) => ["todayPlan", date] as const,
  weekPlan: (startDate?: string) => ["weekPlan", startDate] as const,
};

export const useStudyPlansQuery = (filters?: StudyPlansParams) =>
  useQuery<PaginatedResponse<StudyPlanListItem>, NormalizedApiError>({
    queryKey: studyPlansQueryKeys.studyPlans(filters),
    queryFn: async () => {
      try {
        return await getStudyPlansApi(filters);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useCreateStudyPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyPlanDetail, NormalizedApiError, StudyPlanCreateRequest>({
    mutationFn: async (payload) => {
      try {
        return await createStudyPlanApi(payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: (plan) => {
      queryClient.setQueryData(studyPlansQueryKeys.studyPlan(plan.id), plan);
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlansBase });
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan });
    },
  });
};

export const useStudyPlanDetailQuery = (id: number) =>
  useQuery<StudyPlanDetail, NormalizedApiError>({
    enabled: Number.isFinite(id) && id > 0,
    queryKey: studyPlansQueryKeys.studyPlan(id),
    queryFn: async () => {
      try {
        return await getStudyPlanDetailApi(id);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useUpdateStudyPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyPlanDetail, NormalizedApiError, UpdateStudyPlanVariables>({
    mutationFn: async ({ id, payload }) => {
      try {
        return await updateStudyPlanApi(id, payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: (plan, variables) => {
      queryClient.setQueryData(studyPlansQueryKeys.studyPlan(plan.id), plan);
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlansBase });
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlan(variables.id) });
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan });
    },
  });
};

export const useDeleteStudyPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedApiError, number>({
    mutationFn: async (id) => {
      try {
        await deleteStudyPlanApi(id);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlansBase });
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlan(id) });
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan });
    },
  });
};

export const useStudyPlanTasksQuery = (id: number, params?: StudyPlanTasksParams) =>
  useQuery<PaginatedResponse<StudyTask>, NormalizedApiError>({
    enabled: Number.isFinite(id) && id > 0,
    queryKey: studyPlansQueryKeys.studyPlanTasks(id),
    queryFn: async () => {
      try {
        return await getStudyPlanTasksApi(id, params);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useTodayPlanQuery = () =>
  useQuery<TodayPlan, NormalizedApiError>({
    queryKey: studyPlansQueryKeys.todayPlanFor(formatApiDate(dayjs())),
    queryFn: async () => {
      try {
        return await getTodayPlanApi();
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useWeekPlanQuery = (startDate?: string) =>
  useQuery<WeekPlan, NormalizedApiError>({
    queryKey: studyPlansQueryKeys.weekPlan(startDate),
    queryFn: async () => {
      try {
        return await getWeekPlanApi(startDate);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useStudyTaskDetailQuery = (id: number) =>
  useQuery<StudyTask, NormalizedApiError>({
    enabled: Number.isFinite(id) && id > 0,
    queryKey: studyPlansQueryKeys.studyTask(id),
    queryFn: async () => {
      try {
        return await getStudyTaskDetailApi(id);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useCompleteStudyTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyTaskStatusResponse, NormalizedApiError, TaskMutationVariables>({
    mutationFn: async ({ taskId }) => {
      try {
        return await completeStudyTaskApi(taskId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};

export const useSkipStudyTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyTaskStatusResponse, NormalizedApiError, TaskMutationVariables>({
    mutationFn: async ({ taskId }) => {
      try {
        return await skipStudyTaskApi(taskId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};

export const useReopenStudyTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyTaskStatusResponse, NormalizedApiError, TaskMutationVariables>({
    mutationFn: async ({ taskId }) => {
      try {
        return await reopenStudyTaskApi(taskId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};

export const useUpdateStudyTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyTask, NormalizedApiError, UpdateStudyTaskVariables>({
    mutationFn: async ({ taskId, payload }) => {
      try {
        return await updateStudyTaskApi(taskId, payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};
