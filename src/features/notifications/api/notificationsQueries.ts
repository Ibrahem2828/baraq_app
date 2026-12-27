import { useEffect, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import { useAuthStore } from "../../../store/authStore";
import {
  getNotificationsApi,
  getNotificationPreferencesApi,
  getUnreadNotificationCountApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  updateNotificationPreferencesApi,
  type NotificationsParams,
} from "./notificationsApi";
import {
  clearPendingNotificationPreferences,
  queuePendingNotificationPreferences,
  readCachedNotificationPreferences,
  readPendingNotificationPreferences,
  writeCachedNotificationPreferences,
} from "../storage/notificationPreferencesStorage";
import type {
  AppNotification,
  MarkAllReadResponse,
  NotificationPreferences,
  NotificationUnreadCount,
} from "../types";

export const notificationsQueryKeys = {
  all: ["notifications"] as const,
  list: (params?: NotificationsParams) => ["notifications", "list", params ?? {}] as const,
  unreadCount: () => ["notifications", "unread-count"] as const,
  preferences: () => ["notifications", "preferences"] as const,
};

export type NotificationPreferencesSnapshot = {
  preferences: NotificationPreferences;
  /** `"cache"` means the server was unreachable and local preferences are shown. */
  source: "server" | "cache";
};

export type UpdateNotificationPreferencesPatch = Partial<NotificationPreferences>;

type UpdatePreferencesContext = {
  userId?: number;
  previous?: NotificationPreferencesSnapshot;
  optimistic?: NotificationPreferencesSnapshot;
};

const OFFLINE_ERROR_CODES = new Set(["NETWORK", "TIMEOUT", "SERVER"]);

export const isOfflineNotificationPreferencesError = (
  error: NormalizedApiError | null | undefined,
): boolean => Boolean(error && OFFLINE_ERROR_CODES.has(error.code));

export const useNotificationsQuery = (params?: NotificationsParams) =>
  useQuery<PaginatedResponse<AppNotification>, NormalizedApiError>({
    queryKey: notificationsQueryKeys.list(params),
    queryFn: () => apiCall(() => getNotificationsApi(params)),
    staleTime: 30_000,
  });
export const useUnreadNotificationCountQuery = () =>
  useQuery<NotificationUnreadCount, NormalizedApiError>({
    queryKey: notificationsQueryKeys.unreadCount(),
    queryFn: () => apiCall(getUnreadNotificationCountApi),
    staleTime: 30_000,
  });

export const useMarkNotificationReadMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<AppNotification, NormalizedApiError, number>({
    mutationFn: (id) => apiCall(() => markNotificationReadApi(id)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all });
    },
  });
};

export const useMarkAllNotificationsReadMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<MarkAllReadResponse, NormalizedApiError, void>({
    mutationFn: () => apiCall(markAllNotificationsReadApi),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all });
    },
  });
};

const fetchNotificationPreferences = async (
  userId: number,
): Promise<NotificationPreferencesSnapshot> => {
  const pending = await readPendingNotificationPreferences(userId);
  try {
    let preferences: NotificationPreferences;
    if (Object.keys(pending).length > 0) {
      // Flush any offline edits before reading the account state.
      preferences = await apiCall(() => updateNotificationPreferencesApi(pending));
      await clearPendingNotificationPreferences(userId).catch(() => undefined);
    } else {
      preferences = await apiCall(getNotificationPreferencesApi);
    }
    await writeCachedNotificationPreferences(userId, preferences).catch(() => undefined);
    return { preferences, source: "server" };
  } catch (error) {
    const cached = await readCachedNotificationPreferences(userId);
    if (cached) return { preferences: cached, source: "cache" };
    throw error;
  }
};

export const useNotificationPreferencesQuery = () => {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => notificationsQueryKeys.preferences(), []);

  const query = useQuery<NotificationPreferencesSnapshot, NormalizedApiError>({
    queryKey,
    enabled: !!userId,
    retry: false,
    staleTime: 30_000,
    queryFn: () => fetchNotificationPreferences(userId!),
  });

  // Show the device's last known preferences immediately, before the network responds.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void readCachedNotificationPreferences(userId).then((cached) => {
      if (cancelled || !cached) return;
      if (!queryClient.getQueryData<NotificationPreferencesSnapshot>(queryKey)) {
        queryClient.setQueryData<NotificationPreferencesSnapshot>(queryKey, {
          preferences: cached,
          source: "cache",
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [queryClient, queryKey, userId]);

  return query;
};

export const useUpdateNotificationPreferencesMutation = () => {
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => notificationsQueryKeys.preferences(), []);

  return useMutation<
    NotificationPreferences,
    NormalizedApiError,
    UpdateNotificationPreferencesPatch,
    UpdatePreferencesContext
  >({
    mutationFn: async (patch) => {
      const userId = useAuthStore.getState().user?.id;
      const pending = userId ? await readPendingNotificationPreferences(userId) : {};
      return apiCall(() => updateNotificationPreferencesApi({ ...pending, ...patch }));
    },
    onMutate: async (patch) => {
      const userId = useAuthStore.getState().user?.id;
      const previous = queryClient.getQueryData<NotificationPreferencesSnapshot>(queryKey);
      if (!previous) return { userId };
      const optimistic: NotificationPreferencesSnapshot = {
        preferences: { ...previous.preferences, ...patch },
        source: previous.source,
      };
      queryClient.setQueryData<NotificationPreferencesSnapshot>(queryKey, optimistic);
      if (userId) {
        await writeCachedNotificationPreferences(userId, optimistic.preferences).catch(() => undefined);
      }
      return { userId, previous, optimistic };
    },
    onSuccess: async (updated, _patch, context) => {
      const userId = context?.userId ?? useAuthStore.getState().user?.id;
      queryClient.setQueryData<NotificationPreferencesSnapshot>(queryKey, {
        preferences: updated,
        source: "server",
      });
      if (userId) {
        await clearPendingNotificationPreferences(userId).catch(() => undefined);
        await writeCachedNotificationPreferences(userId, updated).catch(() => undefined);
      }
    },
    onError: async (error, patch, context) => {
      if (!context?.previous || !context.optimistic) return;
      const userId = context.userId;
      if (OFFLINE_ERROR_CODES.has(error.code)) {
        // Keep the optimistic value and queue it for the next successful sync.
        if (userId) {
          await writeCachedNotificationPreferences(userId, context.optimistic.preferences).catch(
            () => undefined,
          );
          await queuePendingNotificationPreferences(userId, patch).catch(() => undefined);
        }
        queryClient.setQueryData<NotificationPreferencesSnapshot>(queryKey, {
          preferences: context.optimistic.preferences,
          source: "cache",
        });
        return;
      }
      queryClient.setQueryData<NotificationPreferencesSnapshot>(queryKey, context.previous);
      if (userId) {
        await writeCachedNotificationPreferences(userId, context.previous.preferences).catch(
          () => undefined,
        );
      }
    },
  });
};
