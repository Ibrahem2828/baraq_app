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
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import * as SecureStore from "expo-secure-store";

import { useAuthStore } from "../../../../store/authStore";
import {
  getNotificationPreferencesApi,
  updateNotificationPreferencesApi,
} from "../../api/notificationsApi";
import { notificationStorageKeys } from "../../storage/notificationPreferencesStorage";
import type { NotificationPreferences } from "../../types";
import { NotificationPreferencesScreen } from "../NotificationPreferencesScreen";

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

jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));

const store = (SecureStore as unknown as { __store: Map<string, string> }).__store;
const mockedGet = jest.mocked(getNotificationPreferencesApi);
const mockedUpdate = jest.mocked(updateNotificationPreferencesApi);

const defaults: NotificationPreferences = {
  ai_jobs_enabled: true,
  study_reminders_enabled: true,
  billing_updates_enabled: true,
  push_enabled: true,
  in_app_enabled: true,
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function renderPreferences() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <NotificationPreferencesScreen />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  store.clear();
  useAuthStore.getState().clearAuth();
  useAuthStore.getState().setSession({
    accessToken: "a",
    refreshToken: "r",
    user: { id: 1, email: "student@example.com" } as never,
  });
  mockedGet.mockResolvedValue({ ...defaults });
  mockedUpdate.mockImplementation(async (patch) => ({ ...defaults, ...patch }));
  mockRegisterPushDevice.mockResolvedValue({
    status: "registered",
    token: "ExponentPushToken[device-1]",
    device: {
      id: 1,
      token: "ExponentPushToken[device-1]",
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

it("loads synced preferences from the backend and caches them for offline use", async () => {
  mockedGet.mockResolvedValueOnce({ ...defaults, billing_updates_enabled: false });
  renderPreferences();

  const aiSwitch = await screen.findByLabelText("نتائج الذكاء الاصطناعي");
  expect(aiSwitch.props.value).toBe(true);
  expect(screen.getByLabelText("تحديثات الدفع وشام كاش").props.value).toBe(false);
  expect(mockedGet).toHaveBeenCalledTimes(1);
  await waitFor(() => {
    const cached = store.get(notificationStorageKeys.preferences(1));
    expect(cached).toContain('"billing_updates_enabled":false');
  });
});

it("applies a toggle optimistically, PATCHes the server, and shows saved state", async () => {
  const pending = deferred<NotificationPreferences>();
  mockedUpdate.mockReturnValueOnce(pending.promise);
  renderPreferences();

  const aiSwitch = await screen.findByLabelText("نتائج الذكاء الاصطناعي");
  fireEvent(aiSwitch, "valueChange", false);

  await waitFor(() => expect(screen.getByLabelText("نتائج الذكاء الاصطناعي").props.value).toBe(false));
  expect(mockedUpdate).toHaveBeenCalledWith({ ai_jobs_enabled: false });

  pending.resolve({ ...defaults, ai_jobs_enabled: false });
  expect(await screen.findByText("تم الحفظ")).toBeTruthy();
  expect(store.get(notificationStorageKeys.preferences(1))).toContain('"ai_jobs_enabled":false');
});

it("keeps an offline toggle locally, queues it, and flushes it on sync", async () => {
  mockedUpdate
    .mockRejectedValueOnce({ code: "NETWORK", message: "offline" })
    .mockResolvedValueOnce({ ...defaults, ai_jobs_enabled: false });
  renderPreferences();

  const aiSwitch = await screen.findByLabelText("نتائج الذكاء الاصطناعي");
  fireEvent(aiSwitch, "valueChange", false);

  expect(
    await screen.findByText(/تعذّر الاتصال بالخادم. تُحفظ تغييراتك على هذا الجهاز/),
  ).toBeTruthy();
  expect(screen.getByLabelText("نتائج الذكاء الاصطناعي").props.value).toBe(false);
  expect(store.get(notificationStorageKeys.pendingPreferences(1))).toBe('{"ai_jobs_enabled":false}');

  fireEvent.press(screen.getByText("مزامنة الآن"));

  await waitFor(() => expect(mockedUpdate).toHaveBeenCalledTimes(2));
  expect(mockedUpdate).toHaveBeenLastCalledWith({ ai_jobs_enabled: false });
  await waitFor(() =>
    expect(screen.queryByText(/تعذّر الاتصال بالخادم. تُحفظ تغييراتك على هذا الجهاز/)).toBeNull(),
  );
  expect(store.has(notificationStorageKeys.pendingPreferences(1))).toBe(false);
});

it("falls back to cached preferences and flags offline mode when loading fails", async () => {
  store.set(
    notificationStorageKeys.preferences(1),
    JSON.stringify({ ...defaults, ai_jobs_enabled: false }),
  );
  mockedGet.mockRejectedValueOnce({ code: "NETWORK", message: "offline" });
  renderPreferences();

  const aiSwitch = await screen.findByLabelText("نتائج الذكاء الاصطناعي");
  expect(aiSwitch.props.value).toBe(false);
  expect(
    screen.getByText(/تعذّر الاتصال بالخادم. تُحفظ تغييراتك على هذا الجهاز/),
  ).toBeTruthy();
});

it("rolls back and surfaces a server validation error", async () => {
  mockedUpdate.mockRejectedValueOnce({ code: "VALIDATION", message: "تحقق من البيانات المدخلة ثم أعد المحاولة." });
  renderPreferences();

  const aiSwitch = await screen.findByLabelText("نتائج الذكاء الاصطناعي");
  fireEvent(aiSwitch, "valueChange", false);

  expect(
    await screen.findByText("تحقق من البيانات المدخلة ثم أعد المحاولة."),
  ).toBeTruthy();
  expect(screen.getByLabelText("نتائج الذكاء الاصطناعي").props.value).toBe(true);
});

it("requests push permission and registers the device when push is enabled", async () => {
  renderPreferences();

  const pushSwitch = await screen.findByLabelText("إشعارات الدفع");
  fireEvent(pushSwitch, "valueChange", true);

  await waitFor(() => expect(mockRegisterPushDevice).toHaveBeenCalledWith({ requestPermission: true }));
  expect(await screen.findByText("إشعارات الدفع مفعّلة على هذا الجهاز.")).toBeTruthy();
  expect(mockedUpdate).toHaveBeenCalledWith({ push_enabled: true });

  fireEvent(screen.getByLabelText("إشعارات الدفع"), "valueChange", false);
  await waitFor(() => expect(mockUnregisterPushDevice).toHaveBeenCalledTimes(1));
});

it("shows a permission message when push registration is denied", async () => {
  mockRegisterPushDevice.mockResolvedValueOnce({ status: "denied" });
  renderPreferences();

  fireEvent(await screen.findByLabelText("إشعارات الدفع"), "valueChange", true);

  expect(
    await screen.findByText("لم يُسمح بالإشعارات. يمكنك تفعيلها من إعدادات الجهاز."),
  ).toBeTruthy();
});
