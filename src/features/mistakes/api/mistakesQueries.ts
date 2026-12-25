import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  FlashcardReviewRequest,
  FlashcardReviewState,
  MistakeCreateRequest,
  MistakeEntry,
  MistakeFilters,
  ReviewQueueItem,
  ReviewResult,
} from "../types";
import {
  createMistakeApi,
  deleteMistakeApi,
  getMistakesApi,
  getReviewQueueApi,
  importMistakesFromAttemptApi,
  reviewFlashcardApi,
  reviewMistakeApi,
} from "./mistakesApi";

export { QUEUE_LIMIT } from "./mistakesApi";

export const mistakesQueryKeys = {
  all: ["mistakes"] as const,
  list: (filters: MistakeFilters) => ["mistakes", "list", filters] as const,
  queue: ["mistakes", "queue"] as const,
};

const guard = async <T>(run: () => Promise<T>): Promise<T> => {
  try {
    return await run();
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const useMistakesQuery = (filters: MistakeFilters = {}) =>
  useQuery<PaginatedResponse<MistakeEntry>, NormalizedApiError>({
    queryKey: mistakesQueryKeys.list(filters),
    queryFn: () => guard(() => getMistakesApi(filters)),
  });

export const useReviewQueueQuery = (options?: { enabled?: boolean; refetchOnMount?: "always" }) =>
  useQuery<ReviewQueueItem[], NormalizedApiError>({
    queryKey: mistakesQueryKeys.queue,
    enabled: options?.enabled ?? true,
    ...(options?.refetchOnMount ? { refetchOnMount: options.refetchOnMount } : {}),
    queryFn: () => guard(() => getReviewQueueApi()),
  });

const useInvalidateMistakes = () => {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: mistakesQueryKeys.all });
};

export const useCreateMistakeMutation = () => {
  const invalidate = useInvalidateMistakes();
  return useMutation<MistakeEntry, NormalizedApiError, MistakeCreateRequest>({
    mutationFn: (payload) => guard(() => createMistakeApi(payload)),
    onSuccess: invalidate,
  });
};

export const useDeleteMistakeMutation = () => {
  const invalidate = useInvalidateMistakes();
  return useMutation<void, NormalizedApiError, number>({
    mutationFn: (id) => guard(() => deleteMistakeApi(id)),
    onSuccess: invalidate,
  });
};

export const useImportMistakesMutation = () => {
  const invalidate = useInvalidateMistakes();
  return useMutation<MistakeEntry[], NormalizedApiError, number>({
    mutationFn: (attempt) => guard(() => importMistakesFromAttemptApi(attempt)),
    onSuccess: invalidate,
  });
};

/**
 * Reviews one mistake. The queue is deliberately not refetched per card (the screen walks a snapshot);
 * it is invalidated when the session ends or the screen unmounts, see ReviewTodayScreen.
 */
export const useReviewMistakeMutation = () =>
  useMutation<MistakeEntry, NormalizedApiError, { id: number; result: ReviewResult }>({
    mutationFn: ({ id, result }) => guard(() => reviewMistakeApi(id, result)),
  });

export const useReviewFlashcardMutation = () =>
  useMutation<FlashcardReviewState, NormalizedApiError, FlashcardReviewRequest>({
    mutationFn: (payload) => guard(() => reviewFlashcardApi(payload)),
  });

/** Due count for badges (Home/Profile); the backend caps the queue, so this is "up to 100". */
export const useDueReviewCount = (options?: { enabled?: boolean }) => {
  const query = useReviewQueueQuery(options);
  return { ...query, count: query.data?.length ?? 0 };
};

export const useInvalidateMistakesNow = useInvalidateMistakes;
