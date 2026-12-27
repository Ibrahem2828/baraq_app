import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type {
  AIJob,
  AIJobCapabilities,
  AIJobFeedbackRecord,
  AIJobListItem,
  CreateAIJobPayload,
  SubmitAIJobFeedbackPayload,
} from "../types";

export const getAIJobCapabilities = async (): Promise<AIJobCapabilities> => {
  const response = await apiClient.get<AIJobCapabilities>(apiRoutes.aiJobs.capabilities);
  return unwrapEnvelope<AIJobCapabilities>(response.data);
};

export const listAIJobPage = async (params?: Record<string, string>) => {
  const response = await apiClient.get<AIJobListItem[] | { results: AIJobListItem[]; next?: string | null }>(apiRoutes.aiJobs.list, {
    params,
  });
  const data = unwrapEnvelope<AIJobListItem[] | { results: AIJobListItem[]; next?: string | null }>(response.data);
  if (Array.isArray(data)) return { results: data, more: false };
  if (!Array.isArray(data.results)) throw new Error("Invalid job history");
  return { results: data.results, more: Boolean(data.next) };
};

export const listAIJobs = async (params?: Record<string, string>) => (await listAIJobPage(params)).results;

export const createAIJob = async (payload: CreateAIJobPayload): Promise<AIJob> => {
  const response = await apiClient.post<AIJob>(apiRoutes.aiJobs.list, payload);
  return unwrapEnvelope<AIJob>(response.data);
};

export const getAIJob = async (publicId: string): Promise<AIJob> => {
  const response = await apiClient.get<AIJob>(apiRoutes.aiJobs.detail(publicId));
  return unwrapEnvelope<AIJob>(response.data);
};

export const refreshAIJob = async (publicId: string): Promise<AIJob> => {
  const response = await apiClient.post<AIJob>(apiRoutes.aiJobs.refresh(publicId));
  return unwrapEnvelope<AIJob>(response.data);
};

export const cancelAIJob = async (publicId: string): Promise<AIJob> => {
  const response = await apiClient.post<AIJob>(apiRoutes.aiJobs.cancel(publicId));
  return unwrapEnvelope<AIJob>(response.data);
};

export const submitAIJobFeedback = async (
  publicId: string,
  payload: SubmitAIJobFeedbackPayload,
): Promise<AIJobFeedbackRecord> => {
  const response = await apiClient.post<AIJobFeedbackRecord>(apiRoutes.aiJobs.feedback(publicId), payload);
  return unwrapEnvelope<AIJobFeedbackRecord>(response.data);
};

/**
 * The caller's own rating for a completed job, or null when they have not rated it yet.
 * The API answers 404 in that case; any other failure is surfaced as a real error.
 */
export const getAIJobFeedback = async (publicId: string): Promise<AIJobFeedbackRecord | null> => {
  try {
    const response = await apiClient.get<AIJobFeedbackRecord>(apiRoutes.aiJobs.feedback(publicId));
    return unwrapEnvelope<AIJobFeedbackRecord>(response.data);
  } catch (error) {
    if (normalizeApiError(error).code === "NOT_FOUND") return null;
    throw error;
  }
};
