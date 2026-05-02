import { useCallback, useState } from "react";

import {
  getCurrentUserApi,
  getStudentProfileApi,
  refreshTokenApi,
} from "../features/auth/api/authApi";
import { useLoginMutation, useRegisterMutation } from "../features/auth/api/authQueries";
import { LoginRequest, RegisterRequest, StudentProfile } from "../features/auth/types";
import { clearTokens, getAccessToken, getRefreshToken, saveAccessToken, saveTokens } from "../services/api/tokenStorage";
import { normalizeApiError, NormalizedApiError } from "../services/api/errorNormalizer";
import { useAppStore } from "../store/appStore";
import { useAuthStore } from "../store/authStore";

const fetchProfileOrNull = async (): Promise<StudentProfile | null> => {
  try {
    return await getStudentProfileApi();
  } catch {
    return null;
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
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setStudentProfile = useAuthStore((state) => state.setStudentProfile);
  const setIsSessionRestoring = useAuthStore((state) => state.setIsSessionRestoring);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const resetProfileSetupPlaceholderBypass = useAppStore(
    (state) => state.resetProfileSetupPlaceholderBypass,
  );
  const resetSubjectsSelection = useAppStore((state) => state.resetSubjectsSelection);
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const [error, setError] = useState<NormalizedApiError | null>(null);

  const login = useCallback(
    async (payload: LoginRequest) => {
      setError(null);

      try {
        const response = await loginMutation.mutateAsync(payload);
        await saveTokens(response.access, response.refresh);

        setSession({
          accessToken: response.access,
          refreshToken: response.refresh,
          user: response.user,
        });

        const profile = await fetchProfileOrNull();
        setStudentProfile(profile);

        return response;
      } catch (unknownError) {
        const normalizedError = normalizeApiError(unknownError);
        setError(normalizedError);
        throw normalizedError;
      }
    },
    [loginMutation, setSession, setStudentProfile],
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      setError(null);

      try {
        const passwordForLogin = payload.password;
        const response = await registerMutation.mutateAsync(payload);

        await login({
          email: payload.email,
          password: passwordForLogin,
        });

        return response;
      } catch (unknownError) {
        const normalizedError = normalizeApiError(unknownError);
        setError(normalizedError);
        throw normalizedError;
      }
    },
    [login, registerMutation],
  );

  const logout = useCallback(async () => {
    setError(null);
    await clearTokens();
    resetProfileSetupPlaceholderBypass();
    resetSubjectsSelection();
    clearAuth();
  }, [clearAuth, resetProfileSetupPlaceholderBypass, resetSubjectsSelection]);

  const refreshSession = useCallback(async () => {
    setError(null);

    try {
      const storedRefreshToken = useAuthStore.getState().refreshToken ?? (await getRefreshToken());

      if (!storedRefreshToken) {
        throw new Error("No refresh token is available.");
      }

      const response = await refreshTokenApi(storedRefreshToken);
      await saveAccessToken(response.access);
      setAccessToken(response.access);

      return response.access;
    } catch (unknownError) {
      await clearTokens();
      clearAuth();

      const normalizedError = normalizeApiError(unknownError);
      setError(normalizedError);
      throw normalizedError;
    }
  }, [clearAuth, setAccessToken]);

  const restoreSession = useCallback(async () => {
    setError(null);
    setIsSessionRestoring(true);

    try {
      const [storedAccessToken, storedRefreshToken] = await Promise.all([
        getAccessToken(),
        getRefreshToken(),
      ]);

      if (!storedAccessToken && !storedRefreshToken) {
        await clearTokens();
        clearAuth();
        return;
      }

      if (!storedAccessToken && storedRefreshToken) {
        const response = await refreshTokenApi(storedRefreshToken);
        await saveAccessToken(response.access);
        setAccessToken(response.access);
      }

      const userResponse = await getCurrentUserApi();
      const latestAccessToken =
        useAuthStore.getState().accessToken ?? storedAccessToken ?? (await getAccessToken());

      if (!latestAccessToken || !storedRefreshToken) {
        await clearTokens();
        clearAuth();
        return;
      }

      setSession({
        accessToken: latestAccessToken,
        refreshToken: storedRefreshToken,
        user: userResponse,
      });

      const profile = await fetchProfileOrNull();
      setStudentProfile(profile);
    } catch (unknownError) {
      await clearTokens();
      clearAuth();

      const normalizedError = normalizeApiError(unknownError);
      setError(normalizedError);
    } finally {
      setIsSessionRestoring(false);
    }
  }, [clearAuth, setAccessToken, setIsSessionRestoring, setSession, setStudentProfile]);

  return {
    user,
    studentProfile,
    accessToken,
    refreshToken,
    isAuthenticated,
    isLoading: loginMutation.isPending || registerMutation.isPending || isSessionRestoring,
    isSessionRestoring,
    error,
    login,
    register,
    logout,
    restoreSession,
    refreshSession,
    clearAuth,
  };
};
