import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  AppNotification,
  MarkAllReadResponse,
  NotificationPreferences,
  NotificationUnreadCount,
  PushDevice,
  PushDeviceRegistration,
} from "../types";

export type NotificationsParams = { page?: number; page_size?: number; unread?: boolean; category?: string; ordering?: string };
export const getNotificationsApi = async (params?: NotificationsParams): Promise<PaginatedResponse<AppNotification>> => { const response = await apiClient.get<PaginatedResponse<AppNotification>>(apiRoutes.notifications.list, { params }); return unwrapPage<AppNotification>(response.data); };
export const getUnreadNotificationCountApi = async (): Promise<NotificationUnreadCount> => { const response = await apiClient.get<NotificationUnreadCount>(apiRoutes.notifications.unreadCount); return unwrapEnvelope(response.data); };
export const markNotificationReadApi = async (id: number): Promise<AppNotification> => { const response = await apiClient.post<AppNotification>(apiRoutes.notifications.markRead(id)); return unwrapEnvelope(response.data); };
export const markAllNotificationsReadApi = async (): Promise<MarkAllReadResponse> => { const response = await apiClient.post<MarkAllReadResponse>(apiRoutes.notifications.markAllRead); return unwrapEnvelope(response.data); };

export const getNotificationPreferencesApi = async (): Promise<NotificationPreferences> => {
  const response = await apiClient.get<NotificationPreferences>(apiRoutes.notifications.preferences);
  return unwrapEnvelope(response.data);
};

export const updateNotificationPreferencesApi = async (
  patch: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> => {
  const response = await apiClient.patch<NotificationPreferences>(apiRoutes.notifications.preferences, patch);
  return unwrapEnvelope(response.data);
};

export const registerPushDeviceApi = async (device: PushDeviceRegistration): Promise<PushDevice> => {
  const response = await apiClient.post<PushDevice>(apiRoutes.notifications.devices, device);
  return unwrapEnvelope(response.data);
};

export const unregisterPushDeviceApi = async (token: string): Promise<void> => {
  await apiClient.delete(apiRoutes.notifications.devices, { data: { token }, timeout: 5_000 });
};
