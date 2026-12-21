import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { archive } from "../local/storage";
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
  todayPlan: ["todayPlan"] as const,
  // Prefix used to invalidate every day's entry; the query itself is keyed by
  // the local date so a plan fetched yesterday is not shown as today's.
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
    retry: false,
    networkMode: "always",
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

export const useStudyPlanDetailQuery = (id: number) => {
  const owner = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  const session = getSessionGeneration();
  return useQuery<StudyPlanDetail, NormalizedApiError>({
    enabled: !!owner && Number.isFinite(id) && id > 0,
    queryKey: [...studyPlansQueryKeys.studyPlan(id), owner, session],
    queryFn: async () => {
      try {
        const plan = await getStudyPlanDetailApi(id);
        if (session !== getSessionGeneration() || owner !== useAuthStore.getState().user?.id || plan.id !== id)
          throw new Error("Plan context changed");
        return plan;
      } catch (error) {
        const failure = normalizeApiError(error);
        if (session === getSessionGeneration() && (failure.status === 403 || failure.status === 404))
          void archive.remove("plan", id).catch(() => undefined);
        throw failure;
      }
    },
  });
};

export const useUpdateStudyPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyPlanDetail, NormalizedApiError, UpdateStudyPlanVariables>({
    retry: false,
    networkMode: "always",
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
      void archive.remove("plan", variables.id).catch(() => undefined);
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan });
    },
  });
};

export const useDeleteStudyPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedApiError, number>({
    retry: false,
    networkMode: "always",
    mutationFn: async (id) => {
      try {
        await deleteStudyPlanApi(id);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: (_, id) => {
      void archive.remove("plan", id).catch(() => undefined);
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
    retry: false,
    networkMode: "always",
    mutationFn: async ({ taskId }) => {
      try {
        return await completeStudyTaskApi(taskId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      if (variables.planId) void archive.remove("plan", variables.planId).catch(() => undefined);
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};

export const useSkipStudyTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyTaskStatusResponse, NormalizedApiError, TaskMutationVariables>({
    retry: false,
    networkMode: "always",
    mutationFn: async ({ taskId }) => {
      try {
        return await skipStudyTaskApi(taskId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      if (variables.planId) void archive.remove("plan", variables.planId).catch(() => undefined);
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};

export const useReopenStudyTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyTaskStatusResponse, NormalizedApiError, TaskMutationVariables>({
    retry: false,
    networkMode: "always",
    mutationFn: async ({ taskId }) => {
      try {
        return await reopenStudyTaskApi(taskId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      if (variables.planId) void archive.remove("plan", variables.planId).catch(() => undefined);
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};

export const useUpdateStudyTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudyTask, NormalizedApiError, UpdateStudyTaskVariables>({
    retry: false,
    networkMode: "always",
    mutationFn: async ({ taskId, payload }) => {
      try {
        return await updateStudyTaskApi(taskId, payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: async (_, variables) => {
      if (variables.planId) void archive.remove("plan", variables.planId).catch(() => undefined);
      await invalidateTaskRelatedQueries(queryClient, variables);
    },
  });
};
