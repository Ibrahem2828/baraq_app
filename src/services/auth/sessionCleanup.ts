import { queryClient } from "../queryClient";
import { useAuthStore } from "../../store/authStore";
import { clearActiveAIJobs } from "../../features/aiJobs/storage/activeAIJobsStorage";
import { clearTokens } from "../api/tokenStorage";

let clearingSession: Promise<void> | null = null;

export const clearLocalSession = async (): Promise<void> => {
  if (!clearingSession) {
    clearingSession = (async () => {
      try {
        await Promise.all([clearTokens(), clearActiveAIJobs()]);
      } finally {
        useAuthStore.getState().clearAuth();
        queryClient.clear();
      }
    })().finally(() => {
      clearingSession = null;
    });
  }

  return clearingSession;
};