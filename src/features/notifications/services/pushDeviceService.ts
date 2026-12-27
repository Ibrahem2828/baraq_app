import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { apiCall } from "../../../services/api/apiCall";
import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import { useAuthStore } from "../../../store/authStore";
import { registerPushDeviceApi, unregisterPushDeviceApi } from "../api/notificationsApi";
import { notificationStorageKeys } from "../storage/notificationPreferencesStorage";
import type { PushDevice, PushPlatform } from "../types";

type StoredPushDevice = {
  token: string;
  userId?: number;
};

export type PushRegistrationResult =
  | { status: "registered"; token: string; device: PushDevice }
  | { status: "permission_required" }
  | { status: "denied" }
  | { status: "unauthenticated" }
  | { status: "unavailable"; reason?: string }
  | { status: "failed"; error: NormalizedApiError };

export type PushRegistrationOptions = {
  /** Show the OS notification permission prompt when permission is still undetermined. */
  requestPermission?: boolean;
  userId?: number;
};

const resolveProjectId = (): string | undefined => {
  const easConfig = Constants.easConfig as { projectId?: string } | null | undefined;
  if (easConfig?.projectId) return easConfig.projectId;
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | null | undefined;
  return extra?.eas?.projectId;
};

const resolvePlatform = (): PushPlatform => {
  if (Platform.OS === "ios") return "ios";
  if (Platform.OS === "web") return "web";
  return "android";
};

const readStoredPushDevice = async (): Promise<StoredPushDevice | null> => {
  try {
    const raw = await SecureStore.getItemAsync(notificationStorageKeys.pushDevice);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    if (typeof record.token !== "string" || !record.token.trim()) return null;
    return {
      token: record.token.trim(),
      userId: typeof record.userId === "number" ? record.userId : undefined,
    };
  } catch {
    return null;
  }
};

const writeStoredPushDevice = async (record: StoredPushDevice): Promise<void> => {
  try {
    await SecureStore.setItemAsync(notificationStorageKeys.pushDevice, JSON.stringify(record));
  } catch {
    // The token is still registered server-side; the next session can re-register it.
  }
};

const clearStoredPushDevice = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(notificationStorageKeys.pushDevice);
  } catch {
    // Best effort: never block logout on secure storage failures.
  }
};

export const getStoredPushDeviceToken = async (): Promise<string | null> =>
  (await readStoredPushDevice())?.token ?? null;

/**
 * Requests permission when needed, obtains an Expo push token and upserts the
 * device against `POST /notifications/devices/`. Never throws.
 */
export const registerPushDevice = async (
  options: PushRegistrationOptions = {},
): Promise<PushRegistrationResult> => {
  const userId = options.userId ?? useAuthStore.getState().user?.id;
  if (!userId) return { status: "unauthenticated" };

  try {
    let permissions = await Notifications.getPermissionsAsync();
    if (!permissions.granted && options.requestPermission) {
      permissions = await Notifications.requestPermissionsAsync();
    }
    if (!permissions.granted) {
      return permissions.status === "undetermined" ? { status: "permission_required" } : { status: "denied" };
    }

    const projectId = resolveProjectId();
    const tokenResponse = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    const token = typeof tokenResponse?.data === "string" ? tokenResponse.data.trim() : "";
    if (!token) return { status: "unavailable", reason: "empty_token" };

    const device = await apiCall(() =>
      registerPushDeviceApi({ token, platform: resolvePlatform(), provider: "expo" }),
    );
    await writeStoredPushDevice({ token, userId });
    return { status: "registered", token, device };
  } catch (error) {
    return { status: "failed", error: normalizeApiError(error) };
  }
};

/**
 * Deactivates the stored device token (`DELETE /notifications/devices/`) and
 * clears it locally. Safe to call during logout, including when offline.
 */
export const unregisterPushDevice = async (): Promise<void> => {
  const stored = await readStoredPushDevice();
  if (!stored?.token) return;
  try {
    await unregisterPushDeviceApi(stored.token);
  } catch {
    // Best effort on logout; the local record is cleared regardless.
  } finally {
    await clearStoredPushDevice();
  }
};
