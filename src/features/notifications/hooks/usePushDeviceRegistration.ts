import { useCallback, useEffect, useRef, useState } from "react";

import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { useNotificationPreferencesQuery } from "../api/notificationsQueries";
import {
  registerPushDevice,
  unregisterPushDevice,
  type PushRegistrationOptions,
  type PushRegistrationResult,
} from "../services/pushDeviceService";

export type PushRegistrationState = "idle" | "checking" | PushRegistrationResult["status"];

/**
 * Keeps the current device's Expo push token in sync with the backend while
 * the learner is signed in. Automatic registration is silent (it only runs
 * when the OS permission is already granted); explicit UI actions can pass
 * `requestPermission: true` through `register()`.
 */
export const usePushDeviceRegistration = (options: { auto?: boolean } = {}) => {
  const auto = options.auto ?? true;
  const userId = useAuthStore((state) => (state.isAuthenticated ? state.user?.id : undefined));
  const preferencesQuery = useNotificationPreferencesQuery();
  const pushEnabled = preferencesQuery.data?.preferences.push_enabled ?? false;
  const [state, setState] = useState<PushRegistrationState>("idle");
  const [lastResult, setLastResult] = useState<PushRegistrationResult | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const register = useCallback(
    async (
      registerOptions: Omit<PushRegistrationOptions, "userId"> = {},
    ): Promise<PushRegistrationResult> => {
      if (mounted.current) setState("checking");
      const result = await registerPushDevice(registerOptions);
      if (mounted.current) {
        setLastResult(result);
        setState(result.status);
      }
      return result;
    },
    [],
  );

  const unregister = useCallback(async (): Promise<void> => {
    await unregisterPushDevice();
    if (mounted.current) {
      setLastResult(null);
      setState("idle");
    }
  }, []);

  useEffect(() => {
    if (!auto || !userId || !pushEnabled) return;
    let cancelled = false;
    const generation = getSessionGeneration();
    void registerPushDevice({ requestPermission: false }).then((result) => {
      if (
        cancelled ||
        generation !== getSessionGeneration() ||
        useAuthStore.getState().user?.id !== userId
      ) {
        return;
      }
      setLastResult(result);
      setState(result.status);
    });
    return () => {
      cancelled = true;
    };
  }, [auto, pushEnabled, userId]);

  return {
    state,
    lastResult,
    isRegistering: state === "checking",
    permissionRequired: state === "permission_required",
    register,
    unregister,
  };
};

/** Headless component mounted once at app root to keep the push token registered. */
export const PushNotificationsLifecycle = () => {
  usePushDeviceRegistration();
  return null;
};
