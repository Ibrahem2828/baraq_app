/* eslint-disable import/first -- jest.mock() factories must be declared before the modules they mock are imported. */
import { act, renderHook } from "@testing-library/react-native";

// Integration test: real apiClient refresh single-flight + real session
// generation (sessionCleanup) + real auth store, with the network and secure
// storage mocked. Covers logout racing an in-flight token refresh.

type FakeAxiosInstance = jest.Mock & {
  post: jest.Mock;
  interceptors: { request: { use: jest.Mock }; response: { use: jest.Mock } };
};
const mockInstances: FakeAxiosInstance[] = [];

jest.mock("axios", () => {
  const actual = jest.requireActual("axios");
  const mockMakeInstance = (): FakeAxiosInstance => {
    const instance = jest.fn() as FakeAxiosInstance;
    instance.post = jest.fn();
    instance.interceptors = { request: { use: jest.fn() }, response: { use: jest.fn() } };
    mockInstances.push(instance);
    return instance;
  };
  return {
    __esModule: true,
    ...actual,
    default: { ...actual.default, create: jest.fn(() => mockMakeInstance()) },
  };
});

jest.mock("../../features/auth/api/authQueries", () => ({
  useLoginMutation: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useRegisterMutation: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useVerifyEmailOTPMutation: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));

const mockLogoutApi = jest.fn();
jest.mock("../../features/auth/api/authApi", () => ({
  getCurrentUserApi: jest.fn(),
  getStudentProfileApi: jest.fn(),
  logoutApi: (...args: unknown[]) => mockLogoutApi(...args),
}));

const mockSaveTokens = jest.fn();
const mockClearTokens = jest.fn();
jest.mock("../../services/api/tokenStorage", () => ({
  saveTokens: (...args: unknown[]) => mockSaveTokens(...args),
  clearTokens: (...args: unknown[]) => mockClearTokens(...args),
  getTokens: jest.fn(async () => null),
  getAccessToken: jest.fn(async () => null),
  getRefreshToken: jest.fn(async () => null),
}));

jest.mock("../../features/aiJobs/storage/activeAIJobsStorage", () => ({
  clearActiveAIJobs: jest.fn(async () => undefined),
}));

jest.mock("../../features/notifications/services/pushDeviceService", () => ({
  unregisterPushDevice: jest.fn(async () => undefined),
}));

jest.mock("../../services/queryClient", () => ({
  queryClient: { clear: jest.fn() },
}));

jest.mock("../../services/observability", () => ({
  reportError: jest.fn(),
}));

import { useAuthStore } from "../../store/authStore";

// ES imports are hoisted above `mockInstances` initialisation, so modules that
// call axios.create() at load time are required lazily here instead.
/* eslint-disable @typescript-eslint/no-require-imports -- see comment above */
const loadSubjects = () => ({
  refreshAuthTokens: require("../../services/api/apiClient").refreshAuthTokens as () => Promise<unknown>,
  useAuth: require("../useAuth").useAuth as typeof import("../useAuth").useAuth,
});
/* eslint-enable @typescript-eslint/no-require-imports */

describe("logout during an in-flight token refresh", () => {
  let refreshAuthTokens: () => Promise<unknown>;
  let useAuth: typeof import("../useAuth").useAuth;

  beforeAll(() => {
    ({ refreshAuthTokens, useAuth } = loadSubjects());
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockSaveTokens.mockResolvedValue(undefined);
    mockClearTokens.mockResolvedValue(undefined);
    mockLogoutApi.mockResolvedValue(undefined);
    useAuthStore.getState().setSession({
      accessToken: "access-0",
      refreshToken: "refresh-0",
      user: { id: 1, email: "student@example.com" } as never,
    });
  });

  it("does not persist the rotated tokens and revokes the newest refresh token", async () => {
    const rawApiClient = mockInstances[0];
    let resolveRefresh!: (value: unknown) => void;
    rawApiClient.post.mockReturnValue(
      new Promise((resolve) => {
        resolveRefresh = resolve;
      }),
    );

    // A 401 somewhere in the app kicks off a refresh using refresh-0.
    const inFlightRefresh = refreshAuthTokens();
    const refreshOutcome = inFlightRefresh.then(
      () => "resolved",
      (error: Error) => error.name,
    );
    await Promise.resolve();
    expect(rawApiClient.post).toHaveBeenCalledWith(expect.any(String), { refresh: "refresh-0" });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      const logoutPromise = result.current.logout();
      // Backend rotates refresh-0 -> refresh-1 after logout has started.
      resolveRefresh({ data: { access: "access-1", refresh: "refresh-1" } });
      await logoutPromise;
    });

    expect(mockLogoutApi).toHaveBeenCalledTimes(1);
    expect(mockLogoutApi).toHaveBeenCalledWith("refresh-1");
    expect(mockSaveTokens).not.toHaveBeenCalled();
    await expect(refreshOutcome).resolves.toBe("StaleSessionRefreshError");

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(mockClearTokens).toHaveBeenCalled();
  });

  it("sends the stored refresh token when no refresh is in flight", async () => {
    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.logout();
    });

    expect(mockLogoutApi).toHaveBeenCalledWith("refresh-0");
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
