import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import { trackEvent } from "../../../services/observability";
import { reconcileTrackedAIJob, trackActiveAIJob } from "../storage/activeAIJobsStorage";
import { subscriptionQueryKeys } from "../../subscriptions/api/subscriptionsQueries";
import { isTerminalAIJobStatus } from "../types";
import type { AIJob, CreateAIJobPayload, SubmitAIJobFeedbackPayload } from "../types";
import {
  cancelAIJob,
  createAIJob,
  getAIJob,
  getAIJobCapabilities,
  refreshAIJob,
  submitAIJobFeedback,
} from "./aiJobsApi";

const normalize = async <T>(operation: () => Promise<T>): Promise<T> => {
  try {
    return await operation();
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const aiJobQueryKeys = {
  all: ["aiJobs"] as const,
  capabilities: ["aiJobs", "capabilities"] as const,
  detail: (publicId: string) => ["aiJobs", "detail", publicId] as const,
};

const syncJob = (queryClient: QueryClient, job: AIJob): void => {
  queryClient.setQueryData(aiJobQueryKeys.detail(job.public_id), job);
  if (isTerminalAIJobStatus(job.status)) {
    // A finished job changes the request count and storage on the usage screen.
    void queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all });
  }
  void reconcileTrackedAIJob(job);
};

export const useAIJobCapabilitiesQuery = () =>
  useQuery({
    queryKey: aiJobQueryKeys.capabilities,
    queryFn: () => normalize(getAIJobCapabilities),
    staleTime: 5 * 60 * 1000,
  });

export const useAIJobQuery = (publicId?: string) => {
  const queryClient = useQueryClient();
  return useQuery<AIJob, NormalizedApiError>({
    enabled: Boolean(publicId),
    queryKey: aiJobQueryKeys.detail(publicId ?? ""),
    queryFn: async () => {
      const job = await normalize(() => getAIJob(publicId ?? ""));
      syncJob(queryClient, job);
      return job;
    },
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
};

export const useCreateAIJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<AIJob, NormalizedApiError, CreateAIJobPayload>({
    mutationFn: (payload) => normalize(() => createAIJob(payload)),
    onSuccess: (job) => {
      trackEvent({ name: "ai_job_created", attributes: { character: job.character, taskType: job.task_type } });
      syncJob(queryClient, job);
      if (!job.completed_at) {
        void trackActiveAIJob({ publicId: job.public_id, createdAt: job.created_at });
      }
    },
  });
};

export const useRefreshAIJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<AIJob, NormalizedApiError, string>({
    mutationFn: (publicId) => normalize(() => refreshAIJob(publicId)),
    onSuccess: (job) => syncJob(queryClient, job),
  });
};

export const useCancelAIJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<AIJob, NormalizedApiError, string>({
    mutationFn: (publicId) => normalize(() => cancelAIJob(publicId)),
    onSuccess: (job) => syncJob(queryClient, job),
  });
};

export const useSubmitAIJobFeedbackMutation = () =>
  useMutation<unknown, NormalizedApiError, { publicId: string; payload: SubmitAIJobFeedbackPayload }>({
    mutationFn: ({ publicId, payload }) => normalize(() => submitAIJobFeedback(publicId, payload)),
  });