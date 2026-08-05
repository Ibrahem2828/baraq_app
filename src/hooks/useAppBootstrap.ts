import { useCallback, useEffect, useState } from "react";
import * as SplashScreen from "expo-splash-screen";

import { getStudentProfileApi } from "../features/auth/api/authApi";
import { getUserSubjectsApi } from "../features/subjects/api/subjectsApi";
import { normalizeApiError, type NormalizedApiError } from "../services/api/errorNormalizer";
import { getOnboardingSeen, setOnboardingSeen } from "../services/storage/onboardingStorage";
import { useAuthStore } from "../store/authStore";
import { useAppStore } from "../store/appStore";
import { loadFonts } from "../config/fonts";
import { useAuth } from "./useAuth";

export type BootstrapStatus =
  | "loading"
  | "unauthenticated"
  | "needs_profile_setup"
  | "needs_subject_selection"
  | "ready"
  | "error";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export const useAppBootstrap = () => {
  const { isAuthenticated, restoreSession, studentProfile } = useAuth();
  const hasCompletedSubjectsSelection = useAppStore(
    (state) => state.hasCompletedSubjectsSelection,
  );
  const [status, setStatus] = useState<BootstrapStatus>("loading");
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [error, setError] = useState<NormalizedApiError | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const bootstrap = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      await loadFonts().catch(() => undefined);
      const seenOnboarding = await getOnboardingSeen();
      setHasSeenOnboarding(seenOnboarding);

      if (!isAuthenticated) {
        const restored = await restoreSession();
        if (!restored) { setStatus("unauthenticated"); return; }
      }

      if (!useAuthStore.getState().isAuthenticated) {
        setStatus("unauthenticated");
        return;
      }

      const profile = useAuthStore.getState().studentProfile ?? (await getStudentProfileApi());
      useAuthStore.getState().setStudentProfile(profile);
      if (!profile || !profile.is_setup_completed) {
        setStatus("needs_profile_setup");
        return;
      }

      const userSubjects = await getUserSubjectsApi({ page_size: 1 });
      const subjectCount = userSubjects.count ?? userSubjects.results.length;
      if (subjectCount < 1 && !hasCompletedSubjectsSelection) {
        setStatus("needs_subject_selection");
        return;
      }

      if (subjectCount < 1) {
        setStatus("needs_subject_selection");
        return;
      }

      setStatus("ready");
    } catch (unknownError) {
      setError(normalizeApiError(unknownError));
      setStatus("error");
    } finally {
      await SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [hasCompletedSubjectsSelection, isAuthenticated, restoreSession]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap, retryKey, studentProfile?.is_setup_completed]);

  return {
    status,
    error,
    hasSeenOnboarding,
    isAuthenticated: status !== "unauthenticated",
    studentProfile,
    markOnboardingSeen: () => {
      setHasSeenOnboarding(true);
      void setOnboardingSeen();
    },
    retryBootstrap: () => setRetryKey((value) => value + 1),
  };
};