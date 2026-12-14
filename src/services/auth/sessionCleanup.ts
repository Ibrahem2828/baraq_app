import { queryClient } from "../queryClient";
import { useAuthStore } from "../../store/authStore";
import { clearActiveAIJobs } from "../../features/aiJobs/storage/activeAIJobsStorage";
import { clearTokens } from "../api/tokenStorage";

let clearingSession: Promise<void> | null = null;

// Monotonic session generation. Any async work that captured an older
// generation (e.g. an in-flight token refresh) must not write session state
// after the session has been ended by logout or local cleanup.
let sessionGeneration = 0;

export const getSessionGeneration = (): number => sessionGeneration;

export const bumpSessionGeneration = (): number => {
  sessionGeneration += 1;
  return sessionGeneration;
};

export const clearLocalSession = async (): Promise<void> => {
  bumpSessionGeneration();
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