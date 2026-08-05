import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { AppNotification, MarkAllReadResponse, NotificationUnreadCount } from "../types";
import { getNotificationsApi, getUnreadNotificationCountApi, markAllNotificationsReadApi, markNotificationReadApi, type NotificationsParams } from "./notificationsApi";

export const notificationsQueryKeys = { all: ["notifications"] as const, list: (params?: NotificationsParams) => ["notifications", "list", params ?? {}] as const, unreadCount: () => ["notifications", "unread-count"] as const };
const request = async <T>(callback: () => Promise<T>): Promise<T> => { try { return await callback(); } catch (error) { throw normalizeApiError(error); } };
export const useNotificationsQuery = (params?: NotificationsParams) => useQuery<PaginatedResponse<AppNotification>, NormalizedApiError>({ queryKey: notificationsQueryKeys.list(params), queryFn: () => request(() => getNotificationsApi(params)), staleTime: 30_000 });
export const useUnreadNotificationCountQuery = () => useQuery<NotificationUnreadCount, NormalizedApiError>({ queryKey: notificationsQueryKeys.unreadCount(), queryFn: () => request(getUnreadNotificationCountApi), staleTime: 30_000 });
export const useMarkNotificationReadMutation = () => { const queryClient = useQueryClient(); return useMutation<AppNotification, NormalizedApiError, number>({ mutationFn: (id) => request(() => markNotificationReadApi(id)), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all }); } }); };
export const useMarkAllNotificationsReadMutation = () => { const queryClient = useQueryClient(); return useMutation<MarkAllReadResponse, NormalizedApiError, void>({ mutationFn: () => request(markAllNotificationsReadApi), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all }); } }); };
