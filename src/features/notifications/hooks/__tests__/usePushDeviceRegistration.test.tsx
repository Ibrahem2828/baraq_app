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

import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";

import { useAuthStore } from "../../../../store/authStore";
import { getNotificationPreferencesApi } from "../../api/notificationsApi";
import type { NotificationPreferences } from "../../types";
import { usePushDeviceRegistration } from "../usePushDeviceRegistration";

jest.mock("../../api/notificationsApi", () => ({
  getNotificationsApi: jest.fn(),
  getUnreadNotificationCountApi: jest.fn(),
  markNotificationReadApi: jest.fn(),
  markAllNotificationsReadApi: jest.fn(),
  getNotificationPreferencesApi: jest.fn(),
  updateNotificationPreferencesApi: jest.fn(),
}));

const mockRegisterPushDevice = jest.fn();
const mockUnregisterPushDevice = jest.fn();
jest.mock("../../services/pushDeviceService", () => ({
  registerPushDevice: (...args: unknown[]) => mockRegisterPushDevice(...args),
  unregisterPushDevice: (...args: unknown[]) => mockUnregisterPushDevice(...args),
}));

const mockedGetPreferences = jest.mocked(getNotificationPreferencesApi);
const defaults: NotificationPreferences = {
  ai_jobs_enabled: true,
  study_reminders_enabled: true,
  billing_updates_enabled: true,
  push_enabled: true,
  in_app_enabled: true,
};

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  jest.clearAllMocks();
  useAuthStore.getState().clearAuth();
  useAuthStore.getState().setSession({
    accessToken: "a",
    refreshToken: "r",
    user: { id: 5, email: "student@example.com" } as never,
  });
  mockedGetPreferences.mockResolvedValue({ ...defaults });
  mockRegisterPushDevice.mockResolvedValue({
    status: "registered",
    token: "ExponentPushToken[hook]",
    device: {
      id: 1,
      token: "ExponentPushToken[hook]",
      platform: "android",
      provider: "expo",
      is_active: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
  });
  mockUnregisterPushDevice.mockResolvedValue(undefined);
});

afterEach(() => {
  useAuthStore.getState().clearAuth();
});

it("silently registers once preferences confirm push is enabled", async () => {
  const { result } = renderHook(() => usePushDeviceRegistration(), { wrapper });

  await waitFor(() =>
    expect(mockRegisterPushDevice).toHaveBeenCalledWith({ requestPermission: false }),
  );
  await waitFor(() => expect(result.current.state).toBe("registered"));
  expect(result.current.lastResult?.status).toBe("registered");
});

it("skips automatic registration when push is disabled in preferences", async () => {
  mockedGetPreferences.mockResolvedValue({ ...defaults, push_enabled: false });
  const { result } = renderHook(() => usePushDeviceRegistration(), { wrapper });

  await waitFor(() => expect(mockedGetPreferences).toHaveBeenCalled());
  await act(async () => {
    await Promise.resolve();
  });
  expect(mockRegisterPushDevice).not.toHaveBeenCalled();
  expect(result.current.state).toBe("idle");
});

it("supports explicit registration with permission prompts and unregistering", async () => {
  mockRegisterPushDevice.mockResolvedValueOnce({ status: "denied" });
  const { result } = renderHook(() => usePushDeviceRegistration({ auto: false }), { wrapper });

  let outcome: Awaited<ReturnType<typeof result.current.register>> | undefined;
  await act(async () => {
    outcome = await result.current.register({ requestPermission: true });
  });

  expect(mockRegisterPushDevice).toHaveBeenCalledWith({ requestPermission: true });
  expect(outcome?.status).toBe("denied");
  expect(result.current.state).toBe("denied");
  expect(result.current.permissionRequired).toBe(false);

  await act(async () => {
    await result.current.unregister();
  });
  expect(mockUnregisterPushDevice).toHaveBeenCalledTimes(1);
  expect(result.current.state).toBe("idle");
});
