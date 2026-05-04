import { useEffect, useState } from "react";
import * as SplashScreen from "expo-splash-screen";

import { loadFonts } from "../config/fonts";
import { useAppStore } from "../store/appStore";
import { useAuth } from "./useAuth";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export const useAppBootstrap = () => {
  const hasSeenOnboarding = useAppStore((state) => state.hasSeenOnboarding);
  const hasCompletedSubjectsSelection = useAppStore(
    (state) => state.hasCompletedSubjectsSelection,
  );
  const setHasSeenOnboarding = useAppStore((state) => state.setHasSeenOnboarding);
  const { isAuthenticated, restoreSession, studentProfile } = useAuth();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const startedAt = Date.now();

    const hideNativeSplash = async () => {
      await new Promise((resolve) => setTimeout(resolve, 120));
      await SplashScreen.hideAsync().catch(() => undefined);
    };

    const bootstrap = async () => {
      try {
        await loadFonts().catch(() => true);
        await restoreSession();

        const elapsed = Date.now() - startedAt;
        const splashDelay = Math.max(0, 1100 - elapsed);

        if (splashDelay > 0) {
          await new Promise((resolve) => setTimeout(resolve, splashDelay));
        }
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    };

    void hideNativeSplash();
    void bootstrap();

    return () => {
      isMounted = false;
    };
  }, [restoreSession]);

  const showProfileSetupPrompt =
    isAuthenticated &&
    (!studentProfile || studentProfile.is_setup_completed === false);
  const showSubjectsPrompt =
    isAuthenticated &&
    !showProfileSetupPrompt &&
    studentProfile?.is_setup_completed === true &&
    !hasCompletedSubjectsSelection;

  return {
    isReady,
    hasSeenOnboarding,
    isAuthenticated,
    studentProfile,
    showProfileSetupPrompt,
    showSubjectsPrompt,
    markOnboardingSeen: () => setHasSeenOnboarding(true),
  };
};
