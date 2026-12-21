import { useEffect, useState } from "react";

import { useAIJobQuery } from "../../aiJobs/api/aiJobsQueries";
import { getActiveAIJobs, subscribeToActiveAIJobs } from "../../aiJobs/storage/activeAIJobsStorage";
import { isActiveAIJobStatus, type AIJob } from "../../aiJobs/types";

/**
 * The newest AI job this device is still tracking for the signed-in student.
 * Returns it only while the server says it is not finished, so a stale local
 * record never shows a "continue" card for work that already ended.
 */
export const useLatestActiveAIJob = (): AIJob | undefined => {
  const [publicId, setPublicId] = useState<string | undefined>();

  useEffect(() => {
    let alive = true;
    const load = () => {
      void getActiveAIJobs().then((jobs) => {
        if (!alive) return;
        const newest = [...jobs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
        setPublicId(newest?.publicId);
      });
    };
    load();
    const unsubscribe = subscribeToActiveAIJobs(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  const job = useAIJobQuery(publicId).data;
  return job && isActiveAIJobStatus(job.status) ? job : undefined;
};
