import * as SecureStore from "expo-secure-store";

import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NOTIFICATION_PREFERENCE_KEYS,
  type NotificationPreferences,
} from "../types";

export const notificationStorageKeys = {
  preferences: (userId: number) => `baraq.notificationPreferences.${userId}`,
  pendingPreferences: (userId: number) => `baraq.notificationPreferences.pending.${userId}`,
  legacyActivity: (userId: number) => `baraq.activity.${userId}`,
  pushDevice: "baraq.pushDeviceToken",
} as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const normalizeNotificationPreferences = (value: unknown): NotificationPreferences | null => {
  if (!isRecord(value)) return null;
  const result: NotificationPreferences = { ...DEFAULT_NOTIFICATION_PREFERENCES };
  let found = false;
  for (const key of NOTIFICATION_PREFERENCE_KEYS) {
    if (typeof value[key] === "boolean") {
      result[key] = value[key];
      found = true;
    }
  }
  return found ? result : null;
};

export const normalizeNotificationPreferencePatch = (value: unknown): Partial<NotificationPreferences> => {
  if (!isRecord(value)) return {};
  const patch: Partial<NotificationPreferences> = {};
  for (const key of NOTIFICATION_PREFERENCE_KEYS) {
    if (typeof value[key] === "boolean") patch[key] = value[key];
  }
  return patch;
};

/** Converts the legacy device-only hidden-category string into server preference flags. */
export const preferencesFromLegacyHidden = (raw: string | null): NotificationPreferences | null => {
  if (raw === null) return null;
  const hidden = new Set(raw.split(",").map((item) => item.trim()).filter(Boolean));
  return {
    ...DEFAULT_NOTIFICATION_PREFERENCES,
    ai_jobs_enabled: !hidden.has("ai"),
    study_reminders_enabled: !hidden.has("plan"),
    billing_updates_enabled: !hidden.has("subscription"),
  };
};

let writes: Promise<unknown> = Promise.resolve();
const serialize = <T>(task: () => Promise<T>): Promise<T> => {
  const result = writes.then(task, task);
  writes = result.catch(() => undefined);
  return result;
};

export const readCachedNotificationPreferences = async (
  userId: number,
): Promise<NotificationPreferences | null> => {
  try {
    const cached = await SecureStore.getItemAsync(notificationStorageKeys.preferences(userId));
    if (cached) {
      try {
        const parsed = normalizeNotificationPreferences(JSON.parse(cached));
        if (parsed) return parsed;
      } catch {
        // Fall through to the legacy device preference.
      }
    }
    const legacy = await SecureStore.getItemAsync(notificationStorageKeys.legacyActivity(userId));
    return preferencesFromLegacyHidden(legacy);
  } catch {
    return null;
  }
};

export const writeCachedNotificationPreferences = (
  userId: number,
  preferences: NotificationPreferences,
): Promise<void> =>
  serialize(() =>
    SecureStore.setItemAsync(notificationStorageKeys.preferences(userId), JSON.stringify(preferences)),
  );

export const readPendingNotificationPreferences = async (
  userId: number,
): Promise<Partial<NotificationPreferences>> => {
  try {
    const raw = await SecureStore.getItemAsync(notificationStorageKeys.pendingPreferences(userId));
    if (!raw) return {};
    return normalizeNotificationPreferencePatch(JSON.parse(raw));
  } catch {
    return {};
  }
};

export const queuePendingNotificationPreferences = (
  userId: number,
  patch: Partial<NotificationPreferences>,
): Promise<void> =>
  serialize(async () => {
    const current = await readPendingNotificationPreferences(userId);
    await SecureStore.setItemAsync(
      notificationStorageKeys.pendingPreferences(userId),
      JSON.stringify({ ...current, ...patch }),
    );
  });

export const clearPendingNotificationPreferences = (userId: number): Promise<void> =>
  serialize(() => SecureStore.deleteItemAsync(notificationStorageKeys.pendingPreferences(userId)));
