import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { AppNotification, MarkAllReadResponse, NotificationUnreadCount } from "../types";

export type NotificationsParams = { page?: number; page_size?: number; unread?: boolean; category?: string; ordering?: string };
export const getNotificationsApi = async (params?: NotificationsParams): Promise<PaginatedResponse<AppNotification>> => { const response = await apiClient.get<PaginatedResponse<AppNotification>>(apiRoutes.notifications.list, { params }); return unwrapPage<AppNotification>(response.data); };
export const getUnreadNotificationCountApi = async (): Promise<NotificationUnreadCount> => { const response = await apiClient.get<NotificationUnreadCount>(apiRoutes.notifications.unreadCount); return unwrapEnvelope(response.data); };
export const markNotificationReadApi = async (id: number): Promise<AppNotification> => { const response = await apiClient.post<AppNotification>(apiRoutes.notifications.markRead(id)); return unwrapEnvelope(response.data); };
export const markAllNotificationsReadApi = async (): Promise<MarkAllReadResponse> => { const response = await apiClient.post<MarkAllReadResponse>(apiRoutes.notifications.markAllRead); return unwrapEnvelope(response.data); };
