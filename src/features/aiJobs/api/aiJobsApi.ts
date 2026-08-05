import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type {
  AIJob,
  AIJobCapabilities,
  AIJobListItem,
  CreateAIJobPayload,
  SubmitAIJobFeedbackPayload,
} from "../types";

export const getAIJobCapabilities = async (): Promise<AIJobCapabilities> => {
  const response = await apiClient.get<AIJobCapabilities>(apiRoutes.aiJobs.capabilities);
  return unwrapEnvelope<AIJobCapabilities>(response.data);
};

export const listAIJobs = async (params?: Record<string, string>): Promise<AIJobListItem[]> => {
  const response = await apiClient.get<AIJobListItem[] | { results: AIJobListItem[] }>(apiRoutes.aiJobs.list, {
    params,
  });
  const data = unwrapEnvelope<AIJobListItem[] | { results: AIJobListItem[] }>(response.data);
  return Array.isArray(data) ? data : data.results;
};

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
) => {
  const response = await apiClient.post(apiRoutes.aiJobs.feedback(publicId), payload);
  return unwrapEnvelope(response.data);
};