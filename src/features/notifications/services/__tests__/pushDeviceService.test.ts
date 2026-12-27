/* eslint-disable import/first -- jest.mock() factories must be declared before the modules they mock are imported. */
jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    __store: store,
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { useAuthStore } from "../../../../store/authStore";
import { registerPushDeviceApi, unregisterPushDeviceApi } from "../../api/notificationsApi";
import { notificationStorageKeys } from "../../storage/notificationPreferencesStorage";
import type { PushDevice } from "../../types";
import {
  getStoredPushDeviceToken,
  registerPushDevice,
  unregisterPushDevice,
} from "../pushDeviceService";

jest.mock("../../api/notificationsApi", () => ({
  registerPushDeviceApi: jest.fn(),
  unregisterPushDeviceApi: jest.fn(),
}));

type PermissionResult = Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>;
type TokenResult = Awaited<ReturnType<typeof Notifications.getExpoPushTokenAsync>>;

const permission = (granted: boolean, status: string): PermissionResult =>
  ({ granted, status, canAskAgain: !granted, expires: "never" }) as unknown as PermissionResult;
const tokenResult = (data: string): TokenResult =>
  ({ data, type: "expo" }) as unknown as TokenResult;

const store = (SecureStore as unknown as { __store: Map<string, string> }).__store;
const mockedNotifications = Notifications as jest.Mocked<typeof Notifications>;
const mockedRegister = jest.mocked(registerPushDeviceApi);
const mockedUnregister = jest.mocked(unregisterPushDeviceApi);

const device: PushDevice = {
  id: 11,
  token: "ExponentPushToken[device-1]",
  platform: "android",
  provider: "expo",
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

beforeEach(() => {
  jest.clearAllMocks();
  store.clear();
  useAuthStore.getState().clearAuth();
  useAuthStore.getState().setSession({
    accessToken: "a",
    refreshToken: "r",
    user: { id: 7, email: "student@example.com" } as never,
  });
  mockedNotifications.getPermissionsAsync.mockResolvedValue(permission(false, "undetermined"));
  mockedNotifications.requestPermissionsAsync.mockResolvedValue(permission(false, "undetermined"));
  mockedNotifications.getExpoPushTokenAsync.mockResolvedValue(tokenResult("ExponentPushToken[device-1]"));
  mockedRegister.mockResolvedValue(device);
  mockedUnregister.mockResolvedValue(undefined);
});

afterEach(() => {
  useAuthStore.getState().clearAuth();
});

it("registers the Expo token from expo-notifications against POST /notifications/devices/", async () => {
  mockedNotifications.getPermissionsAsync.mockResolvedValue(permission(true, "granted"));

  const result = await registerPushDevice();

  expect(result).toEqual({ status: "registered", token: "ExponentPushToken[device-1]", device });
  expect(mockedNotifications.getExpoPushTokenAsync).toHaveBeenCalledTimes(1);
  expect(mockedRegister).toHaveBeenCalledWith({
    token: "ExponentPushToken[device-1]",
    platform: Platform.OS === "ios" ? "ios" : Platform.OS === "web" ? "web" : "android",
    provider: "expo",
  });
  expect(await getStoredPushDeviceToken()).toBe("ExponentPushToken[device-1]");
  expect(store.get(notificationStorageKeys.pushDevice)).toContain('"userId":7');
});

it("does not prompt or register when permission is undetermined and no prompt was requested", async () => {
  const result = await registerPushDevice();

  expect(result).toEqual({ status: "permission_required" });
  expect(mockedNotifications.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(mockedNotifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
  expect(mockedRegister).not.toHaveBeenCalled();
});

it("requests OS permission on explicit registration and surfaces denial", async () => {
  mockedNotifications.requestPermissionsAsync.mockResolvedValueOnce(permission(false, "denied"));

  const result = await registerPushDevice({ requestPermission: true });

  expect(result).toEqual({ status: "denied" });
  expect(mockedNotifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(mockedRegister).not.toHaveBeenCalled();
});

it("registers after the OS permission prompt is granted", async () => {
  mockedNotifications.requestPermissionsAsync.mockResolvedValueOnce(permission(true, "granted"));

  const result = await registerPushDevice({ requestPermission: true });

  expect(result.status).toBe("registered");
  expect(mockedNotifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(mockedRegister).toHaveBeenCalledTimes(1);
});

it("does not store a token when the backend registration fails", async () => {
  mockedNotifications.getPermissionsAsync.mockResolvedValue(permission(true, "granted"));
  mockedRegister.mockRejectedValueOnce({ code: "NETWORK", message: "offline" });

  const result = await registerPushDevice();

  expect(result.status).toBe("failed");
  expect(store.has(notificationStorageKeys.pushDevice)).toBe(false);
});

it("does not register when no session is active", async () => {
  useAuthStore.getState().clearAuth();

  await expect(registerPushDevice()).resolves.toEqual({ status: "unauthenticated" });
  expect(mockedNotifications.getPermissionsAsync).not.toHaveBeenCalled();
});

it("unregisters the stored device token on logout and clears it even when the API fails", async () => {
  store.set(notificationStorageKeys.pushDevice, JSON.stringify({ token: "ExponentPushToken[device-1]", userId: 7 }));
  mockedUnregister.mockRejectedValueOnce(new Error("offline"));

  await expect(unregisterPushDevice()).resolves.toBeUndefined();

  expect(mockedUnregister).toHaveBeenCalledWith("ExponentPushToken[device-1]");
  expect(store.has(notificationStorageKeys.pushDevice)).toBe(false);
  expect(await getStoredPushDeviceToken()).toBeNull();
});

it("unregistering without a stored token is a no-op", async () => {
  await unregisterPushDevice();
  expect(mockedUnregister).not.toHaveBeenCalled();
});
