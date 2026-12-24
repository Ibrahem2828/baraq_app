import { useQuery } from "@tanstack/react-query";

import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { positive, uuid } from "../../conversation/content";
import { getAIJob, listAIJobs } from "../api/aiJobsApi";
import type { AIJob, AIJobCharacter } from "../types";

export type ResultReferenceType = "summary" | "study_plan" | "quiz";

type ResultJobLike = {
  public_id?: unknown;
  character?: unknown;
  status?: unknown;
  result_type?: unknown;
  result_id?: unknown;
};

/** A job is linked to a result only when every identity field agrees. */
export function matchesResultJob(
  job: ResultJobLike,
  character: AIJobCharacter,
  resultType: ResultReferenceType,
  resultId: number,
): boolean {
  return (
    job.character === character &&
    job.result_type === resultType &&
    job.status === "completed" &&
    positive(job.result_id) === resultId &&
    uuid(job.public_id)
  );
}

type Args = {
  character: AIJobCharacter;
  resultType: ResultReferenceType;
  resultId?: number;
  /** Optional job id carried in the route; verified before it is trusted. */
  jobId?: string;
  enabled?: boolean;
};

export type ResolvedResultJob = {
  id: string;
  payload: AIJob["result_payload"];
};

/**
 * Resolve the completed AI job that produced a result screen's record. With a
 * job id in the route the job is fetched and checked against the result;
 * otherwise the caller's newest jobs are checked for a completed job that
 * points at this exact result, then that job is fetched for its payload.
 * Resolves to null when no verified job exists — never creates a job or a
 * request for an off-roster/unowned result.
 */
export function useResultJob({ character, resultType, resultId, jobId, enabled = true }: Args) {
  const user = useAuthStore((state) => (state.isAuthenticated ? state.user?.id : undefined));
  const id = positive(resultId);
  const hint = uuid(jobId) ? jobId : undefined;
  const generation = getSessionGeneration();
  return useQuery<ResolvedResultJob | null>({
    queryKey: ["aiJobs", "result-job", user, generation, character, resultType, id, hint],
    enabled: Boolean(enabled && user && id),
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      if (!id || useAuthStore.getState().user?.id !== user) return null;
      let target = hint;
      if (!target) {
        const rows = await listAIJobs({ page: "1", page_size: "20", ordering: "-created_at" });
        if (!Array.isArray(rows) || generation !== getSessionGeneration()) return null;
        const found = rows.find((row) => matchesResultJob(row, character, resultType, id));
        target = found && uuid(found.public_id) ? found.public_id : undefined;
      }
      if (!target || !uuid(target)) return null;
      const job = await getAIJob(target);
      if (
        generation !== getSessionGeneration() ||
        job?.public_id !== target ||
        !matchesResultJob(job, character, resultType, id)
      ) {
        return null;
      }
      return { id: target, payload: job.result_payload };
    },
  });
}

/**
 * The verified completed job id behind a result, for screens that only need
 * to attach the rating card.
 */
export function useResultJobId({ character, resultType, resultId, jobId, enabled = true }: Args): string | undefined {
  return useResultJob({ character, resultType, resultId, jobId, enabled }).data?.id;
}
