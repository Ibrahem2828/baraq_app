import { useEffect, useRef, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useNetInfo } from "@react-native-community/netinfo";

import { queryClient } from "../../../services/queryClient";
import { reportError } from "../../../services/observability";
import { getAIJob } from "../api/aiJobsApi";
import { aiJobQueryKeys } from "../api/aiJobsQueries";
import {
  getActiveAIJobs,
  reconcileTrackedAIJob,
  subscribeToActiveAIJobs,
  type StoredActiveAIJob,
} from "../storage/activeAIJobsStorage";
import { isActiveAIJobStatus } from "../types";

const pollingDelay = (createdAt: string): number => {
  const ageMs = Math.max(0, Date.now() - new Date(createdAt).getTime());
  if (ageMs < 20_000) return 2_000;
  if (ageMs < 60_000) return 3_000;
  if (ageMs < 3 * 60_000) return 5_000;
  return 10_000;
};

export const useAIJobsLifecycle = (): void => {
  const netInfo = useNetInfo();
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const inFlight = useRef(new Set<string>());
  const online = netInfo.isConnected !== false && netInfo.isInternetReachable !== false;
  const foreground = appState === "active";

  const clearTimers = () => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current.clear();
  };

  useEffect(() => {
    const subscription = AppState.addEventListener("change", setAppState);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const schedule = (job: StoredActiveAIJob, milliseconds: number) => {
      const existing = timers.current.get(job.publicId);
      if (existing) clearTimeout(existing);
      timers.current.set(
        job.publicId,
        setTimeout(() => {
          timers.current.delete(job.publicId);
          void poll(job);
        }, milliseconds),
      );
    };

    const poll = async (trackedJob: StoredActiveAIJob) => {
      if (!online || !foreground || inFlight.current.has(trackedJob.publicId)) return;
      inFlight.current.add(trackedJob.publicId);
      try {
        const job = await getAIJob(trackedJob.publicId);
        queryClient.setQueryData(aiJobQueryKeys.detail(job.public_id), job);
        await reconcileTrackedAIJob(job);
        if (isActiveAIJobStatus(job.status)) schedule(trackedJob, pollingDelay(job.created_at));
      } catch (error) {
        reportError({
          name: "ai_job_poll_failed",
          error: error instanceof Error ? error : undefined,
          attributes: { scope: "active_job_poll" },
        });
        // Preserve the last successful state. Network failures never invalidate a user session.
        schedule(trackedJob, 5_000);
      } finally {
        inFlight.current.delete(trackedJob.publicId);
      }
    };

    const synchronize = async () => {
      clearTimers();
      if (!online || !foreground) return;
      const jobs = await getActiveAIJobs();
      jobs.forEach((job) => void poll(job));
    };

    const unsubscribe = subscribeToActiveAIJobs(() => {
      void synchronize();
    });
    void synchronize();
    return () => {
      unsubscribe();
      clearTimers();
    };
  }, [foreground, online]);
};

export const AIJobsLifecycle = () => {
  useAIJobsLifecycle();
  return null;
};