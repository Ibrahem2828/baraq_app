import axios, { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from "axios";

import { APP_DEFAULTS } from "../../config/constants";
import { env } from "../../config/env";
import { apiRoutes } from "../../config/apiRoutes";
import { useAuthStore } from "../../store/authStore";
import { unwrapEnvelope } from "./responseNormalizer";
import { clearTokens, getAccessToken, getRefreshToken, saveAccessToken } from "./tokenStorage";
import type { RefreshResponse } from "../../features/auth/types";

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

const rawApiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: APP_DEFAULTS.requestTimeoutMs,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

const authPublicRoutes = [
  apiRoutes.auth.login,
  apiRoutes.auth.register,
  apiRoutes.auth.refresh,
];

const isPublicAuthRoute = (url?: string): boolean => {
  if (!url) {
    return false;
  }

  return authPublicRoutes.some((route) => url.endsWith(route));
};

let refreshPromise: Promise<string> | null = null;

const requestFreshAccessToken = async (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh = useAuthStore.getState().refreshToken ?? (await getRefreshToken());

      if (!refresh) {
        throw new Error("No refresh token is available.");
      }

      const response = await rawApiClient.post<RefreshResponse>(apiRoutes.auth.refresh, { refresh });
      const data = unwrapEnvelope<RefreshResponse>(response.data);

      await saveAccessToken(data.access);
      useAuthStore.getState().setAccessToken(data.access);

      return data.access;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: APP_DEFAULTS.requestTimeoutMs,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(async (config) => {
  const accessToken = useAuthStore.getState().accessToken ?? (await getAccessToken());
  const headers = AxiosHeaders.from(config.headers);

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  config.headers = headers;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isPublicAuthRoute(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const accessToken = await requestFreshAccessToken();
      const headers = AxiosHeaders.from(originalRequest.headers);

      headers.set("Authorization", `Bearer ${accessToken}`);
      originalRequest.headers = headers;

      return apiClient(originalRequest);
    } catch (refreshError) {
      await clearTokens();
      useAuthStore.getState().clearAuth();
      return Promise.reject(refreshError);
    }
  },
);
