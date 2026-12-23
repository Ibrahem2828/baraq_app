import { useQuery } from "@tanstack/react-query";

import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { positive, uuid } from "../../conversation/content";
import { getAIJob, listAIJobs } from "../api/aiJobsApi";
import type { AIJobCharacter } from "../types";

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

/**
 * Resolve the completed AI job that produced a result screen's record so the
 * student can rate it where they read it. With a job id in the route the job
 * is fetched and checked against the result; otherwise the caller's newest
 * jobs are checked for a completed job that points at this exact result.
 * Returns undefined when no verified job exists (the screen then shows no
 * rating card) — never creates a job or a request.
 */
export function useResultJobId({ character, resultType, resultId, jobId, enabled = true }: Args): string | undefined {
  const user = useAuthStore((state) => (state.isAuthenticated ? state.user?.id : undefined));
  const id = positive(resultId);
  const hint = uuid(jobId) ? jobId : undefined;
  const generation = getSessionGeneration();
  const query = useQuery<string | undefined>({
    queryKey: ["aiJobs", "result-rating", user, generation, character, resultType, id, hint],
    enabled: Boolean(enabled && user && id),
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      if (!id || useAuthStore.getState().user?.id !== user) return undefined;
      if (hint) {
        const job = await getAIJob(hint);
        if (generation !== getSessionGeneration()) return undefined;
        return matchesResultJob(job, character, resultType, id) ? hint : undefined;
      }
      const rows = await listAIJobs({ page: "1", page_size: "20", ordering: "-created_at" });
      if (!Array.isArray(rows) || generation !== getSessionGeneration()) return undefined;
      const found = rows.find((row) => matchesResultJob(row, character, resultType, id));
      return found && uuid(found.public_id) ? found.public_id : undefined;
    },
  });
  return query.data;
}
