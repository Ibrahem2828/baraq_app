import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { positive } from "../../conversation/content";
import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import { quizzesQueryKeys } from "../../quizzes/api/quizzesQueries";
import { studyPlansQueryKeys } from "../../studyPlans/api/studyPlansQueries";
import type {
  CollectionUseResponse,
  CreateCollectionRequest,
  SourceCapabilities,
  SourceId,
  StudentSource,
  StudentSourceCollection,
  StudentSourceCollectionDetail,
  UpdateCollectionRequest,
  UseWithCharacterRequest,
} from "../types";
import {
  createSourceCollection,
  deleteSourceCollection,
  getSourceCollection,
  getSourceCollectionCapabilities,
  getSourceCollectionSources,
  getSourceCollections,
  updateSourceCollection,
  requestCollectionWithCharacter,
  requestCollectionWithFahes,
  requestCollectionWithKhota,
  requestCollectionWithKholasa,
  requestCollectionWithRasheed,
  requestCollectionWithSada,
} from "./sourceCollectionsApi";

type UpdateCollectionVariables = {
  id: SourceId;
  payload: UpdateCollectionRequest;
};

type UseCollectionWithCharacterVariables = {
  id: SourceId;
  payload: UseWithCharacterRequest;
};

export const sourceCollectionQueryKeys = {
  all: ["studentSourceCollections"] as const,
  lists: () => [...sourceCollectionQueryKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) => [...sourceCollectionQueryKeys.lists(), filters ?? {}] as const,
  detail: (id: SourceId) => [...sourceCollectionQueryKeys.all, "detail", id] as const,
  sources: (id: SourceId) => [...sourceCollectionQueryKeys.all, "sources", id] as const,
  capabilities: (id: SourceId) => [...sourceCollectionQueryKeys.all, "capabilities", id] as const,
};

const normalizeMutation = async <T>(callback: () => Promise<T>): Promise<T> => {
  try {
    return await callback();
  } catch (error) {
    throw normalizeApiError(error);
  }
};

const invalidateCollection = async (
  queryClient: ReturnType<typeof useQueryClient>,
  id: SourceId,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: sourceCollectionQueryKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: sourceCollectionQueryKeys.detail(id) }),
    queryClient.invalidateQueries({ queryKey: sourceCollectionQueryKeys.sources(id) }),
    queryClient.invalidateQueries({ queryKey: sourceCollectionQueryKeys.capabilities(id) }),
  ]);
};

const invalidateGeneratedResult = (
  queryClient: ReturnType<typeof useQueryClient>,
  response: CollectionUseResponse,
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

export const useSourceCollectionsQuery = (params?: { search?: string; page?: number }) =>
  useQuery<PaginatedResponse<StudentSourceCollection>, NormalizedApiError>({
    queryKey: sourceCollectionQueryKeys.list(params),
    queryFn: () => normalizeMutation(() => getSourceCollections(params)),
  });

export const useSourceCollectionQuery = (id: SourceId | undefined) =>
  useQuery<StudentSourceCollectionDetail, NormalizedApiError>({
    enabled: !!positive(id),
    queryKey: sourceCollectionQueryKeys.detail(id ?? ""),
    queryFn: () => normalizeMutation(() => getSourceCollection(id ?? "")),
  });

export const useSourceCollectionSourcesQuery = (id: SourceId | undefined) =>
  useQuery<PaginatedResponse<StudentSource> | StudentSource[], NormalizedApiError>({
    enabled: !!positive(id),
    queryKey: sourceCollectionQueryKeys.sources(id ?? ""),
    queryFn: () => normalizeMutation(() => getSourceCollectionSources(id ?? "")),
  });

export const useSourceCollectionCapabilitiesQuery = (id: SourceId | undefined) =>
  useQuery<SourceCapabilities, NormalizedApiError>({
    enabled: !!positive(id),
    queryKey: sourceCollectionQueryKeys.capabilities(id ?? ""),
    queryFn: () => normalizeMutation(() => getSourceCollectionCapabilities(id ?? "")),
  });

export const useCreateSourceCollectionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudentSourceCollectionDetail, NormalizedApiError, CreateCollectionRequest, number>({
    networkMode: "always",
    retry: false,
    onMutate: () => getSessionGeneration(),
    mutationFn: (payload) => normalizeMutation(() => createSourceCollection(payload)),
    onSuccess: (collection, _payload, generation) => {
      if (generation !== getSessionGeneration() || !positive(collection?.id)) return;
      queryClient.setQueryData(sourceCollectionQueryKeys.detail(collection.id), collection);
      void queryClient.invalidateQueries({ queryKey: sourceCollectionQueryKeys.lists() });
    },
  });
};

export const useUpdateSourceCollectionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<StudentSourceCollectionDetail, NormalizedApiError, UpdateCollectionVariables>({
    mutationFn: ({ id, payload }) => normalizeMutation(() => updateSourceCollection(id, payload)),
    onSuccess: async (collection, variables) => {
      queryClient.setQueryData(sourceCollectionQueryKeys.detail(collection.id), collection);
      await invalidateCollection(queryClient, variables.id);
    },
  });
};

export const useDeleteSourceCollectionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedApiError, SourceId>({
    mutationFn: (id) => normalizeMutation(() => deleteSourceCollection(id)),
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: sourceCollectionQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: sourceCollectionQueryKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: ["studentSources", "list"] });
    },
  });
};

export const useUseCollectionWithCharacterMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<CollectionUseResponse, NormalizedApiError, UseCollectionWithCharacterVariables>({
    mutationFn: ({ id, payload }) => normalizeMutation(() => requestCollectionWithCharacter(id, payload)),
    onSuccess: async (response, variables) => {
      await invalidateCollection(queryClient, variables.id);
      invalidateGeneratedResult(queryClient, response);
    },
  });
};

const useCharacterMutation = (
  callback: (id: SourceId) => Promise<CollectionUseResponse>,
  character: "khota" | "fahes" | "rasheed" | "kholasa" | "sada",
) => {
  const queryClient = useQueryClient();

  return useMutation<CollectionUseResponse, NormalizedApiError, SourceId>({
    mutationFn: (id) => normalizeMutation(() => callback(id)),
    onSuccess: async (response, id) => {
      await invalidateCollection(queryClient, id);
      if (character === "khota") {
        void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.studyPlansBase });
        void queryClient.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan });
      }
      if (character === "fahes") {
        void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizzesBase });
      }
      invalidateGeneratedResult(queryClient, response);
    },
  });
};

export const useUseCollectionWithKhotaMutation = () => useCharacterMutation(requestCollectionWithKhota, "khota");
export const useUseCollectionWithFahesMutation = () => useCharacterMutation(requestCollectionWithFahes, "fahes");
export const useUseCollectionWithRasheedMutation = () => useCharacterMutation(requestCollectionWithRasheed, "rasheed");
export const useUseCollectionWithKholasaMutation = () => useCharacterMutation(requestCollectionWithKholasa, "kholasa");
export const useUseCollectionWithSadaMutation = () => useCharacterMutation(requestCollectionWithSada, "sada");
