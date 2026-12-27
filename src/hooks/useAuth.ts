import { useCallback, useState } from "react";

import {
  getCurrentUserApi,
  getStudentProfileApi,
  logoutApi,
} from "../features/auth/api/authApi";
import { useLoginMutation, useRegisterMutation, useVerifyEmailOTPMutation } from "../features/auth/api/authQueries";
import type { LoginRequest, RegisterRequest, StudentProfile, VerifyEmailOTPRequest } from "../features/auth/types";
import { unregisterPushDevice } from "../features/notifications/services/pushDeviceService";
import { bumpSessionGeneration, clearLocalSession, getSessionGeneration } from "../services/auth/sessionCleanup";
import { normalizeApiError, type NormalizedApiError } from "../services/api/errorNormalizer";
import { getAccessToken, getRefreshToken, getTokens, saveTokens } from "../services/api/tokenStorage";
import { getPendingRefreshRotation, refreshAuthTokens } from "../services/api/apiClient";
import { isRefreshTokenRejected } from "../services/auth/refreshErrors";
import { useAppStore } from "../store/appStore";
import { useAuthStore } from "../store/authStore";

const fetchProfileOrNull = async (): Promise<StudentProfile | null> => {
  try {
    return await getStudentProfileApi();
  } catch (error) {
    const normalized = normalizeApiError(error);
    if (normalized.code === "NOT_FOUND") return null;
    throw normalized;
  }
};

export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const studentProfile = useAuthStore((state) => state.studentProfile);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isSessionRestoring = useAuthStore((state) => state.isSessionRestoring);
  const setSession = useAuthStore((state) => state.setSession);
  const setTokens = useAuthStore((state) => state.setTokens);
  const setStudentProfile = useAuthStore((state) => state.setStudentProfile);
  const setIsSessionRestoring = useAuthStore((state) => state.setIsSessionRestoring);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const resetProfileSetupPlaceholderBypass = useAppStore(
    (state) => state.resetProfileSetupPlaceholderBypass,
  );
  const resetSubjectsSelection = useAppStore((state) => state.resetSubjectsSelection);
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const verifyEmailMutation = useVerifyEmailOTPMutation();
  const [error, setError] = useState<NormalizedApiError | null>(null);

  const login = useCallback(
    async (payload: LoginRequest) => {
      setError(null);
      try {
        const response = await loginMutation.mutateAsync(payload);
        const tokens = { accessToken: response.access, refreshToken: response.refresh };
        await saveTokens(tokens);
        setSession({ ...tokens, user: response.user });
        const generation = getSessionGeneration();
        const profile = await fetchProfileOrNull();
        if (generation === getSessionGeneration()) setStudentProfile(profile);
        return response;
      } catch (unknownError) {
        const normalized = normalizeApiError(unknownError);
        setError(normalized);
        throw normalized;
      }
    },
    [loginMutation, setSession, setStudentProfile],
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      setError(null);
      try {
        return await registerMutation.mutateAsync(payload);
      } catch (unknownError) {
        const normalized = normalizeApiError(unknownError);
        setError(normalized);
        throw normalized;
      }
    },
    [registerMutation],
  );

  const verifyEmail = useCallback(
    async (payload: VerifyEmailOTPRequest) => {
      setError(null);
      try {
        const response = await verifyEmailMutation.mutateAsync(payload);
        const tokens = { accessToken: response.access, refreshToken: response.refresh };
        await saveTokens(tokens);
        setSession({ ...tokens, user: response.user });
        const generation = getSessionGeneration();
        const profile = await fetchProfileOrNull();
        if (generation === getSessionGeneration()) setStudentProfile(profile);
        return response;
      } catch (unknownError) {
        const normalized = normalizeApiError(unknownError);
        setError(normalized);
        throw normalized;
      }
    },
    [setSession, setStudentProfile, verifyEmailMutation],
  );

  const logout = useCallback(async () => {
    setError(null);
    // Capture any in-flight refresh, then end the session generation so that
    // refresh result is never persisted. Wait for its rotation so the newest
    // refresh token (not the pre-rotation one) is the one we revoke.
    const pendingRotation = getPendingRefreshRotation();
    bumpSessionGeneration();
    try {
      const rotatedTokens = pendingRotation ? await pendingRotation : null;
      const storedRefreshToken =
        rotatedTokens?.refreshToken ?? useAuthStore.getState().refreshToken ?? (await getRefreshToken());
      if (storedRefreshToken) await logoutApi(storedRefreshToken);
    } catch (unknownError) {
      // Local cleanup in finally is intentional: a disconnected logout must not retain a session.
      setError(normalizeApiError(unknownError));
    } finally {
      try {
        await unregisterPushDevice().catch(() => undefined);
        await clearLocalSession();
      } finally {
        resetProfileSetupPlaceholderBypass();
        resetSubjectsSelection();
      }
    }
  }, [resetProfileSetupPlaceholderBypass, resetSubjectsSelection]);

  const refreshSession = useCallback(async () => {
    setError(null);
    try {
      return (await refreshAuthTokens()).accessToken;
    } catch (unknownError) {
      const normalized = normalizeApiError(unknownError);
      // Only an explicit token rejection ends the session; transient failures keep it.
      if (isRefreshTokenRejected(unknownError, normalized)) await clearLocalSession();
      setError(normalized);
      throw normalized;
    }
  }, []);

  const restoreSession = useCallback(async (): Promise<boolean> => {
    setError(null);
    setIsSessionRestoring(true);
    const generation = getSessionGeneration();

    try {
      const persistedTokens = await getTokens();
      const storedRefreshToken = persistedTokens?.refreshToken ?? (await getRefreshToken());
      if (generation !== getSessionGeneration()) return false;
      if (!storedRefreshToken) {
        await clearLocalSession();
        return false;
      }

      if (persistedTokens) {
        setTokens(persistedTokens);
      } else {
        const storedAccessToken = await getAccessToken();
        if (generation !== getSessionGeneration()) return false;
        if (storedAccessToken) {
          setTokens({ accessToken: storedAccessToken, refreshToken: storedRefreshToken });
        } else {
          await refreshAuthTokens();
        }
      }

      if (generation !== getSessionGeneration()) return false;
      const currentUser = await getCurrentUserApi();
      const latestAccessToken = useAuthStore.getState().accessToken ?? (await getAccessToken());
      const latestRefreshToken = useAuthStore.getState().refreshToken ?? (await getRefreshToken());
      if (generation !== getSessionGeneration()) return false;
      if (!latestAccessToken || !latestRefreshToken) {
        await clearLocalSession();
        return false;
      }

      setSession({
        accessToken: latestAccessToken,
        refreshToken: latestRefreshToken,
        user: currentUser,
      });
      const profile = await fetchProfileOrNull();
      if (generation !== getSessionGeneration()) return false;
      setStudentProfile(profile);
      return true;
    } catch (unknownError) {
      const normalized = normalizeApiError(unknownError);
      if (generation !== getSessionGeneration()) return false;
      if (normalized.code === "UNAUTHORIZED") {
        await clearLocalSession();
        return false;
      }
      setError(normalized);
      throw normalized;
    } finally {
      setIsSessionRestoring(false);
    }
  }, [setIsSessionRestoring, setSession, setStudentProfile, setTokens]);

  return {
    user,
    studentProfile,
    accessToken,
    refreshToken,
    isAuthenticated,
    isLoading: loginMutation.isPending || registerMutation.isPending || verifyEmailMutation.isPending || isSessionRestoring,
    isSessionRestoring,
    error,
    login,
    register,
    verifyEmail,
    logout,
    restoreSession,
    refreshSession,
    clearAuth,
  };
};
