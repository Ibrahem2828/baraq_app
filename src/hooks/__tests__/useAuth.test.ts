/* eslint-disable import/first -- jest.mock() factories must be declared before the modules they mock are imported. */
import { act, renderHook, waitFor } from "@testing-library/react-native";

import { useAuthStore } from "../../store/authStore";
import { useAppStore } from "../../store/appStore";

const mockMutateAsync = jest.fn();
const mockRegisterMutateAsync = jest.fn();
const mockVerifyEmailMutateAsync = jest.fn();

jest.mock("../../features/auth/api/authQueries", () => ({
  useLoginMutation: () => ({ mutateAsync: mockMutateAsync, isPending: false }),
  useRegisterMutation: () => ({ mutateAsync: mockRegisterMutateAsync, isPending: false }),
  useVerifyEmailOTPMutation: () => ({ mutateAsync: mockVerifyEmailMutateAsync, isPending: false }),
}));

const mockGetCurrentUserApi = jest.fn();
const mockGetStudentProfileApi = jest.fn();
const mockLogoutApi = jest.fn();

jest.mock("../../features/auth/api/authApi", () => ({
  getCurrentUserApi: (...args: unknown[]) => mockGetCurrentUserApi(...args),
  getStudentProfileApi: (...args: unknown[]) => mockGetStudentProfileApi(...args),
  logoutApi: (...args: unknown[]) => mockLogoutApi(...args),
}));

const mockSaveTokens = jest.fn();
const mockGetTokens = jest.fn();
const mockGetAccessToken = jest.fn();
const mockGetRefreshToken = jest.fn();

jest.mock("../../services/api/tokenStorage", () => ({
  saveTokens: (...args: unknown[]) => mockSaveTokens(...args),
  getTokens: (...args: unknown[]) => mockGetTokens(...args),
  getAccessToken: (...args: unknown[]) => mockGetAccessToken(...args),
  getRefreshToken: (...args: unknown[]) => mockGetRefreshToken(...args),
}));

const mockRefreshAuthTokens = jest.fn();
jest.mock("../../services/api/apiClient", () => ({
  refreshAuthTokens: (...args: unknown[]) => mockRefreshAuthTokens(...args),
  getPendingRefreshRotation: () => null,
}));

let mockGeneration = 0;
const mockClearLocalSession = jest.fn();
jest.mock("../../services/auth/sessionCleanup", () => ({
  clearLocalSession: (...args: unknown[]) => mockClearLocalSession(...args),
  bumpSessionGeneration: () => ++mockGeneration,
  getSessionGeneration: () => mockGeneration,
}));

const mockUnregisterPushDevice = jest.fn();
jest.mock("../../features/notifications/services/pushDeviceService", () => ({
  unregisterPushDevice: (...args: unknown[]) => mockUnregisterPushDevice(...args),
}));

import { useAuth } from "../useAuth";

const user = { id: 1, email: "student@example.com" } as never;

describe("useAuth", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUnregisterPushDevice.mockResolvedValue(undefined);
    useAuthStore.getState().clearAuth();
    useAppStore.setState({
      hasBypassedProfileSetupPlaceholder: false,
      hasCompletedSubjectsSelection: false,
    });
  });

  it("saves tokens and starts a session on successful login", async () => {
    mockMutateAsync.mockResolvedValue({ access: "access-1", refresh: "refresh-1", user });
    mockGetStudentProfileApi.mockResolvedValue(null);

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login({ email: "student@example.com", password: "pw" });
    });

    expect(mockSaveTokens).toHaveBeenCalledWith({ accessToken: "access-1", refreshToken: "refresh-1" });
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().accessToken).toBe("access-1");
  });

  it("keeps a newly registered account logged out until email verification", async () => {
    mockRegisterMutateAsync.mockResolvedValue({ id: 2, email: "new@example.com", full_name: "New User" });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.register({
        email: "new@example.com",
        full_name: "New User",
        password: "StrongPass123!",
        password_confirm: "StrongPass123!",
      });
    });

    expect(mockMutateAsync).not.toHaveBeenCalled();
    expect(mockSaveTokens).not.toHaveBeenCalled();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("starts a session only after a valid email OTP is verified", async () => {
    mockVerifyEmailMutateAsync.mockResolvedValue({ access: "otp-access", refresh: "otp-refresh", user });
    mockGetStudentProfileApi.mockResolvedValue(null);

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.verifyEmail({ email: "student@example.com", code: "123456" });
    });

    expect(mockSaveTokens).toHaveBeenCalledWith({ accessToken: "otp-access", refreshToken: "otp-refresh" });
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it("normalizes and exposes an error without starting a session on failed login", async () => {
    mockMutateAsync.mockRejectedValue({ code: "UNAUTHORIZED", message: "بيانات الدخول غير صحيحة." });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await expect(
        result.current.login({ email: "student@example.com", password: "wrong" }),
      ).rejects.toBeTruthy();
    });

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.error?.code).toBe("UNAUTHORIZED");
  });

  it("still clears local state if the refresh token cannot be read", async () => {
    mockGetRefreshToken.mockRejectedValueOnce(new Error("storage unavailable"));
    useAppStore.setState({ hasCompletedSubjectsSelection: true });
    const { result } = renderHook(() => useAuth());
    await act(async () => { await result.current.logout(); });
    expect(mockClearLocalSession).toHaveBeenCalledTimes(1);
    expect(mockLogoutApi).not.toHaveBeenCalled();
    expect(useAppStore.getState().hasCompletedSubjectsSelection).toBe(false);
  });

  it("resets academic flags even when local deletion rejects", async () => {
    mockGetRefreshToken.mockResolvedValueOnce(null);
    mockClearLocalSession.mockRejectedValueOnce(new Error("storage unavailable"));
    useAppStore.setState({ hasCompletedSubjectsSelection: true, hasBypassedProfileSetupPlaceholder: true });
    const { result } = renderHook(() => useAuth());
    await act(async () => { await expect(result.current.logout()).rejects.toThrow("storage unavailable"); });
    expect(useAppStore.getState().hasCompletedSubjectsSelection).toBe(false);
    expect(useAppStore.getState().hasBypassedProfileSetupPlaceholder).toBe(false);
  });

  it("ignores a late restore after session invalidation", async () => {
    mockGetTokens.mockResolvedValueOnce({ accessToken: "a", refreshToken: "r" });
    mockGetCurrentUserApi.mockImplementationOnce(async () => { mockGeneration += 1; return user; });
    const { result } = renderHook(() => useAuth());
    await act(async () => { expect(await result.current.restoreSession()).toBe(false); });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(mockGetStudentProfileApi).not.toHaveBeenCalled();
  });

  it.each(["incorrect", "expired", "offline"])("never stores tokens after %s OTP rejection", async reason => {
    mockVerifyEmailMutateAsync.mockRejectedValueOnce({
      code: reason === "offline" ? "NETWORK" : "VALIDATION", message: reason,
    });
    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await expect(result.current.verifyEmail({ email: "student@example.invalid", code: "012345" })).rejects.toBeTruthy();
    });
    expect(mockSaveTokens).not.toHaveBeenCalled();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("clears the local session even when the server logout call fails", async () => {
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    mockLogoutApi.mockRejectedValue(new Error("network down"));

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.logout();
    });

    expect(mockLogoutApi).toHaveBeenCalledWith("r");
    expect(mockUnregisterPushDevice).toHaveBeenCalledTimes(1);
    expect(mockClearLocalSession).toHaveBeenCalledTimes(1);
  });

  it("still clears the local session when unregistering the push device fails", async () => {
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    mockLogoutApi.mockResolvedValue(undefined);
    mockUnregisterPushDevice.mockRejectedValueOnce(new Error("push offline"));

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.logout();
    });

    expect(mockUnregisterPushDevice).toHaveBeenCalledTimes(1);
    expect(mockClearLocalSession).toHaveBeenCalledTimes(1);
  });

  it("clears the local session and rethrows when refresh fails", async () => {
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    mockRefreshAuthTokens.mockRejectedValue({ code: "UNAUTHORIZED", message: "انتهت الجلسة." });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await expect(result.current.refreshSession()).rejects.toBeTruthy();
    });

    expect(mockClearLocalSession).toHaveBeenCalledTimes(1);
  });

  it("keeps the local session when a manual refresh fails transiently (429)", async () => {
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    mockRefreshAuthTokens.mockRejectedValue({ code: "RATE_LIMIT", status: 429, message: "rate limited" });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await expect(result.current.refreshSession()).rejects.toMatchObject({ code: "RATE_LIMIT" });
    });

    expect(mockClearLocalSession).not.toHaveBeenCalled();
  });

  it("treats an unauthorized restore as a clean logged-out state instead of throwing", async () => {
    mockGetTokens.mockResolvedValue({ accessToken: "a", refreshToken: "r" });
    mockGetCurrentUserApi.mockRejectedValue({ code: "UNAUTHORIZED", message: "انتهت الجلسة." });

    const { result } = renderHook(() => useAuth());

    let restored: boolean | undefined;
    await act(async () => {
      restored = await result.current.restoreSession();
    });

    expect(restored).toBe(false);
    expect(mockClearLocalSession).toHaveBeenCalledTimes(1);
  });

  it("restores an authenticated session when a valid refresh token is stored", async () => {
    mockGetTokens.mockResolvedValue({ accessToken: "a", refreshToken: "r" });
    mockGetCurrentUserApi.mockResolvedValue(user);
    mockGetStudentProfileApi.mockResolvedValue(null);

    const { result } = renderHook(() => useAuth());

    let restored: boolean | undefined;
    await act(async () => {
      restored = await result.current.restoreSession();
    });

    expect(restored).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it("reports no session to restore when no refresh token exists", async () => {
    mockGetTokens.mockResolvedValue(null);
    mockGetRefreshToken.mockResolvedValue(null);

    const { result } = renderHook(() => useAuth());

    let restored: boolean | undefined;
    await act(async () => {
      restored = await result.current.restoreSession();
    });

    expect(restored).toBe(false);
    expect(mockClearLocalSession).toHaveBeenCalledTimes(1);
  });
});
