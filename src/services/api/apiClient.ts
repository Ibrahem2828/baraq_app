import axios, { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from "axios";

import { APP_DEFAULTS } from "../../config/constants";
import { apiRoutes } from "../../config/apiRoutes";
import { env } from "../../config/env";
import type { RefreshResponse } from "../../features/auth/types";
import { useAuthStore } from "../../store/authStore";
import { clearLocalSession } from "../auth/sessionCleanup";
import { unwrapEnvelope } from "./responseNormalizer";
import { normalizeApiError } from "./errorNormalizer";
import { reportError } from "../observability";
import { getAccessToken, getRefreshToken, saveTokens, type StoredTokens } from "./tokenStorage";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuthRefresh?: boolean;
    _authRetry?: boolean;
    _transportRetryCount?: number;
  }
}

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  skipAuthRefresh?: boolean;
  _authRetry?: boolean;
  _transportRetryCount?: number;
};

const baseConfig = {
  baseURL: env.API_BASE_URL,
  timeout: APP_DEFAULTS.requestTimeoutMs,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
};

const rawApiClient = axios.create(baseConfig);
export const apiClient = axios.create(baseConfig);

const publicAuthRoutes = new Set([
  apiRoutes.auth.login,
  apiRoutes.auth.register,
  apiRoutes.auth.refresh,
]);

const isPublicAuthRoute = (url?: string): boolean => Boolean(url && publicAuthRoutes.has(url));
const isSafeToRetry = (method?: string): boolean => ["get", "head", "options"].includes(method?.toLowerCase() ?? "get");
const isTransientTransportError = (error: AxiosError): boolean =>
  !error.response || [502, 503, 504].includes(error.response.status);

const delay = (milliseconds: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });

let refreshPromise: Promise<StoredTokens> | null = null;

const createRequestId = (): string =>
  `mob-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export const refreshAuthTokens = async (): Promise<StoredTokens> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = useAuthStore.getState().refreshToken ?? (await getRefreshToken());
      if (!refreshToken) {
        throw new Error("No refresh token is available.");
      }

      const response = await rawApiClient.post<RefreshResponse>(apiRoutes.auth.refresh, {
        refresh: refreshToken,
      });
      const data = unwrapEnvelope<RefreshResponse>(response.data);
      if (!data.access) {
        throw new Error("Refresh response did not contain an access token.");
      }

      const tokens: StoredTokens = {
        accessToken: data.access,
        refreshToken: data.refresh ?? refreshToken,
      };
      await saveTokens(tokens);
      useAuthStore.getState().setTokens(tokens);
      return tokens;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

apiClient.interceptors.request.use(async (config) => {
  const headers = AxiosHeaders.from(config.headers);

  if (!headers.has("X-Request-ID")) {
    headers.set("X-Request-ID", createRequestId());
  }

  if (isPublicAuthRoute(config.url)) {
    headers.delete("Authorization");
  } else {
    const accessToken = useAuthStore.getState().accessToken ?? (await getAccessToken());
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  config.headers = headers;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    if (!originalRequest) return Promise.reject(error);

    if (
      isTransientTransportError(error) &&
      isSafeToRetry(originalRequest.method) &&
      !originalRequest._transportRetryCount
    ) {
      originalRequest._transportRetryCount = 1;
      await delay(350);
      return apiClient(originalRequest);
    }

    if (
      error.response?.status !== 401 ||
      originalRequest._authRetry ||
      originalRequest.skipAuthRefresh ||
      isPublicAuthRoute(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._authRetry = true;
    try {
      const tokens = await refreshAuthTokens();
      const headers = AxiosHeaders.from(originalRequest.headers);
      headers.set("Authorization", `Bearer ${tokens.accessToken}`);
      originalRequest.headers = headers;
      return apiClient(originalRequest);
    } catch (refreshError) {
      const appError = normalizeApiError(refreshError);
      reportError({
        name: "auth_refresh_failed",
        attributes: {
          code: appError.code,
          status: appError.status,
          requestId: appError.requestId,
        },
      });
      await clearLocalSession();
      return Promise.reject(refreshError);
    }
  },
);

export const createRequestController = (): AbortController => new AbortController();