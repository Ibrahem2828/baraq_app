import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import { useAuthStore } from "../../../store/authStore";
import { trackEvent } from "../../../services/observability";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { uuid } from "../../conversation/content";
import { reconcileTrackedAIJob, trackActiveAIJob } from "../storage/activeAIJobsStorage";
import { subscriptionQueryKeys } from "../../subscriptions/api/subscriptionsQueries";
import { isTerminalAIJobStatus } from "../types";
import type { AIJob, AIJobFeedbackRecord, CreateAIJobPayload, SubmitAIJobFeedbackPayload } from "../types";
import {
  cancelAIJob,
  createAIJob,
  getAIJob,
  getAIJobCapabilities,
  getAIJobFeedback,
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
  feedback: (publicId: string) => ["aiJobs", "feedback", publicId] as const,
};

const syncJob = (queryClient: QueryClient, job: AIJob): void => {
  if (!uuid(job?.public_id)) return;
  queryClient.setQueryData(aiJobQueryKeys.detail(job.public_id), job);
  void queryClient.invalidateQueries({ queryKey: ["aiJobs", "conversation"] });
  if (isTerminalAIJobStatus(job.status)) {
    // A finished job changes the request count and storage on the usage screen.
    void queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all });
  }
  void reconcileTrackedAIJob(job).catch(() => undefined);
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
    enabled: uuid(publicId),
    queryKey: aiJobQueryKeys.detail(publicId ?? ""),
    queryFn: async () => {
      const generation = getSessionGeneration();
      if (!uuid(publicId)) throw new Error("Invalid job");
      const job = await normalize(() => getAIJob(publicId));
      if (generation !== getSessionGeneration() || job?.public_id !== publicId) throw new Error("Stale job");
      syncJob(queryClient, job);
      return job;
    },
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
};

export const useCreateAIJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<AIJob, NormalizedApiError, CreateAIJobPayload, number>({
    retry: false,
    networkMode: "always",
    onMutate: () => getSessionGeneration(),
    mutationFn: (payload) => normalize(() => createAIJob(payload)),
    onSuccess: (job, _request, generation) => {
      if (generation !== getSessionGeneration() || !uuid(job?.public_id)) return;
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
  return useMutation<AIJob, NormalizedApiError, string, number>({
    retry: false,
    networkMode: "always",
    onMutate: () => getSessionGeneration(),
    mutationFn: (publicId) => normalize(() => refreshAIJob(publicId)),
    onSuccess: (job, id, generation) => {
      if (generation === getSessionGeneration() && job?.public_id === id) syncJob(queryClient, job);
    },
  });
};

export const useCancelAIJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<AIJob, NormalizedApiError, string, number>({
    retry: false,
    networkMode: "always",
    onMutate: () => getSessionGeneration(),
    mutationFn: (publicId) => normalize(() => cancelAIJob(publicId)),
    onSuccess: (job, id, generation) => {
      if (generation === getSessionGeneration() && job?.public_id === id) syncJob(queryClient, job);
    },
  });
};

/** The caller's own rating for a job, or null when they have not rated it yet. */
export const useAIJobFeedbackQuery = (publicId?: string) => {
  const user = useAuthStore((state) => (state.isAuthenticated ? state.user?.id : undefined));
  return useQuery<AIJobFeedbackRecord | null, NormalizedApiError>({
    queryKey: aiJobQueryKeys.feedback(publicId ?? ""),
    enabled: Boolean(user && uuid(publicId)),
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      const generation = getSessionGeneration();
      if (!uuid(publicId)) throw new Error("Invalid job");
      const feedback = await normalize(() => getAIJobFeedback(publicId));
      if (generation !== getSessionGeneration()) throw new Error("Stale feedback");
      return feedback;
    },
  });
};

export const useSubmitAIJobFeedbackMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<AIJobFeedbackRecord, NormalizedApiError, { publicId: string; payload: SubmitAIJobFeedbackPayload }, number>({
    retry: false,
    networkMode: "always",
    onMutate: () => getSessionGeneration(),
    mutationFn: ({ publicId, payload }) => normalize(() => submitAIJobFeedback(publicId, payload)),
    onSuccess: (feedback, { publicId }, generation) => {
      if (generation !== getSessionGeneration() || !uuid(publicId)) return;
      queryClient.setQueryData(aiJobQueryKeys.feedback(publicId), feedback);
    },
  });
};
