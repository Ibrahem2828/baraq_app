import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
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

export const QUEUE_LIMIT = 50;

export const getMistakesApi = async (filters: MistakeFilters = {}): Promise<PaginatedResponse<MistakeEntry>> => {
  const response = await apiClient.get<unknown>(apiRoutes.mistakes.list, { params: { ...filters, page_size: 100 } });
  return unwrapPage<MistakeEntry>(response.data);
};

export const createMistakeApi = async (payload: MistakeCreateRequest): Promise<MistakeEntry> => {
  const response = await apiClient.post<MistakeEntry>(apiRoutes.mistakes.list, payload);
  return unwrapEnvelope<MistakeEntry>(response.data);
};

export const deleteMistakeApi = async (id: number): Promise<void> => {
  await apiClient.delete(apiRoutes.mistakes.detail(id));
};

/** Returns only the entries created now; questions already in the notebook are skipped by the backend. */
export const importMistakesFromAttemptApi = async (attempt: number): Promise<MistakeEntry[]> => {
  const response = await apiClient.post<unknown>(apiRoutes.mistakes.importFromAttempt, { attempt });
  return unwrapPage<MistakeEntry>(response.data).results;
};

export const reviewMistakeApi = async (id: number, result: ReviewResult): Promise<MistakeEntry> => {
  const response = await apiClient.post<MistakeEntry>(apiRoutes.mistakes.review(id), { result });
  return unwrapEnvelope<MistakeEntry>(response.data);
};

export const getReviewQueueApi = async (limit = QUEUE_LIMIT): Promise<ReviewQueueItem[]> => {
  const response = await apiClient.get<unknown>(apiRoutes.mistakes.reviewQueue, { params: { limit } });
  return unwrapPage<ReviewQueueItem>(response.data).results;
};

export const reviewFlashcardApi = async (payload: FlashcardReviewRequest): Promise<FlashcardReviewState> => {
  const response = await apiClient.post<FlashcardReviewState>(apiRoutes.mistakes.flashcardReview, payload);
  return unwrapEnvelope<FlashcardReviewState>(response.data);
};
