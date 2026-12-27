export type NotificationCategory = string;
export type AppNotification = {
  id: number;
  category: NotificationCategory;
  title: string;
  body: string;
  data: Record<string, string | number | boolean | null>;
  action_url: string | null;
  read_at: string | null;
  is_read: boolean;
  created_at: string;
};
export type NotificationUnreadCount = { count: number };
export type MarkAllReadResponse = { updated: number };

export type NotificationPreferences = {
  ai_jobs_enabled: boolean;
  study_reminders_enabled: boolean;
  billing_updates_enabled: boolean;
  push_enabled: boolean;
  in_app_enabled: boolean;
};

export type NotificationPreferenceKey = keyof NotificationPreferences;

export const NOTIFICATION_PREFERENCE_KEYS: readonly NotificationPreferenceKey[] = [
  "ai_jobs_enabled",
  "study_reminders_enabled",
  "billing_updates_enabled",
  "push_enabled",
  "in_app_enabled",
] as const;

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  ai_jobs_enabled: true,
  study_reminders_enabled: true,
  billing_updates_enabled: true,
  push_enabled: true,
  in_app_enabled: true,
};

export type PushPlatform = "android" | "ios" | "web";
export type PushProvider = "expo" | "fcm";

export type PushDeviceRegistration = {
  token: string;
  platform: PushPlatform;
  provider: PushProvider;
};

export type PushDevice = PushDeviceRegistration & {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};
