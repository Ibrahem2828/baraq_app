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

const logApiRequest = (config: InternalAxiosRequestConfig): void => {
  if (!__DEV__) {
    return;
  }

  console.log("[API] Request:", {
    method: config.method?.toUpperCase(),
    baseURL: config.baseURL,
    url: config.url,
  });
};

const logApiError = (error: AxiosError): void => {
  if (!__DEV__) {
    return;
  }

  console.log("[API] Error:", {
    message: error.message,
    code: error.code,
    status: error.response?.status,
    data: error.response?.data,
    baseURL: error.config?.baseURL,
    url: error.config?.url,
  });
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

if (__DEV__) {
  console.log("[API] Base URL:", env.API_BASE_URL);
}

apiClient.interceptors.request.use(async (config) => {
  const headers = AxiosHeaders.from(config.headers);

  if (!isPublicAuthRoute(config.url)) {
    const accessToken = useAuthStore.getState().accessToken ?? (await getAccessToken());

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  } else {
    headers.delete("Authorization");
  }

  config.headers = headers;
  logApiRequest(config);
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    logApiError(error);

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
