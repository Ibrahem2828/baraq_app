import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { positive } from "../../conversation/content";
import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import { quizzesQueryKeys } from "../../quizzes/api/quizzesQueries";
import { studyPlansQueryKeys } from "../../studyPlans/api/studyPlansQueries";
import type {
  ProcessStudentSourceResponse,
  SourceCapabilities,
  SourceId,
  StudentSource,
  StudentSourceDetail,
  UpdateStudentSourcePayload,
  UploadStudentSourcePayload,
  UseWithCharacterRequest,
  UseWithCharacterResponse,
} from "../types";
import {
  deleteStudentSource,
  getStudentSource,
  getStudentSourceCapabilities,
  getStudentSources,
  type StudentSourcesParams,
  processStudentSource,
  updateStudentSource,
  uploadStudentSource,
  requestSourceWithCharacter,
  requestSourceWithFahes,
  requestSourceWithKhota,
  requestSourceWithKholasa,
  requestSourceWithRasheed,
  requestSourceWithSada,
} from "./sourcesApi";

type UpdateStudentSourceVariables = {
  id: SourceId;
  payload: UpdateStudentSourcePayload;
};

type UseWithCharacterVariables = {
  id: SourceId;
  payload: UseWithCharacterRequest;
};

export const sourceQueryKeys = {
  all: ["studentSources"] as const,
  lists: () => [...sourceQueryKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) => [...sourceQueryKeys.lists(), filters ?? {}] as const,
  detail: (id: SourceId) => [...sourceQueryKeys.all, "detail", id] as const,
  capabilities: (id: SourceId) => [...sourceQueryKeys.all, "capabilities", id] as const,
};

const normalizeMutation = async <T>(callback: () => Promise<T>): Promise<T> => {
  try {
    return await callback();
  } catch (error) {
    throw normalizeApiError(error);
  }
};

const invalidateSource = async (
  queryClient: ReturnType<typeof useQueryClient>,
  id: SourceId,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: sourceQueryKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: sourceQueryKeys.detail(id) }),
    queryClient.invalidateQueries({ queryKey: sourceQueryKeys.capabilities(id) }),
  ]);
};

const invalidateGeneratedResult = (
  queryClient: ReturnType<typeof useQueryClient>,
  response: UseWithCharacterResponse,
) => {
  const resultType = response.result_type ?? response.interaction?.result_type;
  const resultId = response.result_id ?? response.interaction?.result_id;

  if (resultType === "study_plan" || response.study_plan) {
    void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlansBase });
    void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan });

    const planId = Number(response.study_plan?.id ?? resultId);
    if (Number.isFinite(planId) && planId > 0) {
      void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlan(planId) });
    }
  }

  if (resultType === "quiz" || response.quiz) {
    void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizzesBase });

    const quizId = Number(response.quiz?.id ?? resultId);
    if (Number.isFinite(quizId) && quizId > 0) {
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quiz(quizId) });
    }
  }
};

export const useStudentSourcesQuery = (params?: StudentSourcesParams) =>
  useQuery<PaginatedResponse<StudentSource>, NormalizedApiError>({
    queryKey: sourceQueryKeys.list(params),
    queryFn: () => normalizeMutation(() => getStudentSources(params)),
  });

export const useStudentSourceQuery = (id: SourceId | undefined) =>
  useQuery<StudentSourceDetail, NormalizedApiError>({
    enabled: !!positive(id),
    queryKey: sourceQueryKeys.detail(id ?? ""),
    refetchInterval: query => !query.state.error && query.state.dataUpdateCount < 60
      && (query.state.data?.status === "processing" || query.state.data?.status === "uploaded") ? 5000 : false,
    queryFn: () => normalizeMutation(() => getStudentSource(id ?? "")),
  });

export const useStudentSourceCapabilitiesQuery = (id: SourceId | undefined) =>
  useQuery<SourceCapabilities, NormalizedApiError>({
    enabled: !!positive(id),
    queryKey: sourceQueryKeys.capabilities(id ?? ""),
    queryFn: () => normalizeMutation(() => getStudentSourceCapabilities(id ?? "")),
  });

export const useUploadStudentSourceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudentSourceDetail, NormalizedApiError, UploadStudentSourcePayload, number>({
    networkMode: "always",
    retry: false,
    onMutate: () => getSessionGeneration(),
    mutationFn: (payload) => normalizeMutation(() => uploadStudentSource(payload)),
    onSuccess: (source, payload, generation) => {
      if (generation !== getSessionGeneration() || !positive(source?.id)) return;
      queryClient.setQueryData(sourceQueryKeys.detail(source.id), source);
      void queryClient.invalidateQueries({ queryKey: sourceQueryKeys.lists() });
      const collectionId = source.collection_id ?? payload.collection;
      if (collectionId !== undefined && collectionId !== null) {
        void queryClient.invalidateQueries({ queryKey: ["studentSourceCollections", "list"] });
        void queryClient.invalidateQueries({ queryKey: ["studentSourceCollections", "detail", collectionId] });
        void queryClient.invalidateQueries({ queryKey: ["studentSourceCollections", "sources", collectionId] });
      }
    },
  });
};

export const useUpdateStudentSourceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudentSourceDetail, NormalizedApiError, UpdateStudentSourceVariables>({
    mutationFn: ({ id, payload }) => normalizeMutation(() => updateStudentSource(id, payload)),
    onSuccess: (source, variables) => {
      queryClient.setQueryData(sourceQueryKeys.detail(source.id), source);
      void queryClient.invalidateQueries({ queryKey: sourceQueryKeys.detail(variables.id) });
      void queryClient.invalidateQueries({ queryKey: sourceQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: sourceQueryKeys.capabilities(source.id) });
    },
  });
};

export const useDeleteStudentSourceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedApiError, SourceId>({
    mutationFn: (id) => normalizeMutation(() => deleteStudentSource(id)),
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: sourceQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: sourceQueryKeys.detail(id) });
    },
  });
};

export const useProcessStudentSourceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ProcessStudentSourceResponse, NormalizedApiError, SourceId>({
    retry: false,
    networkMode: "always",
    mutationFn: (id) => normalizeMutation(() => processStudentSource(id)),
    onSuccess: async (_, id) => {
      await invalidateSource(queryClient, id);
    },
  });
};

export const useUseSourceWithCharacterMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<UseWithCharacterResponse, NormalizedApiError, UseWithCharacterVariables>({
    mutationFn: ({ id, payload }) => normalizeMutation(() => requestSourceWithCharacter(id, payload)),
    onSuccess: async (response, variables) => {
      await invalidateSource(queryClient, variables.id);
      invalidateGeneratedResult(queryClient, response);
    },
  });
};

const useCharacterMutation = (
  callback: (id: SourceId) => Promise<UseWithCharacterResponse>,
) => {
  const queryClient = useQueryClient();

  return useMutation<UseWithCharacterResponse, NormalizedApiError, SourceId>({
    mutationFn: (id) => normalizeMutation(() => callback(id)),
    onSuccess: async (response, id) => {
      await invalidateSource(queryClient, id);
      invalidateGeneratedResult(queryClient, response);
    },
  });
};

export const useUseSourceWithKhotaMutation = () => useCharacterMutation(requestSourceWithKhota);
export const useUseSourceWithFahesMutation = () => useCharacterMutation(requestSourceWithFahes);
export const useUseSourceWithRasheedMutation = () => useCharacterMutation(requestSourceWithRasheed);
export const useUseSourceWithKholasaMutation = () => useCharacterMutation(requestSourceWithKholasa);
export const useUseSourceWithSadaMutation = () => useCharacterMutation(requestSourceWithSada);
