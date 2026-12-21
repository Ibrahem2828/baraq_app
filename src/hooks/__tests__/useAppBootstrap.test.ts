/* eslint-disable import/first -- jest.mock() factories must be declared before the modules they mock are imported. */
jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn().mockResolvedValue(undefined),
  hideAsync: jest.fn().mockResolvedValue(undefined),
}));

const mockUseAuth = jest.fn();
jest.mock("../useAuth", () => ({
  useAuth: () => mockUseAuth(),
}));

const mockGetStudentProfileApi = jest.fn();
jest.mock("../../features/auth/api/authApi", () => ({
  getStudentProfileApi: (...args: unknown[]) => mockGetStudentProfileApi(...args),
}));

const mockGetUserSubjectsApi = jest.fn();
jest.mock("../../features/subjects/api/subjectsApi", () => ({
  getUserSubjectsApi: (...args: unknown[]) => mockGetUserSubjectsApi(...args),
}));

const mockGetOnboardingSeen = jest.fn();
const mockSetOnboardingSeen = jest.fn();
jest.mock("../../services/storage/onboardingStorage", () => ({
  getOnboardingSeen: (...args: unknown[]) => mockGetOnboardingSeen(...args),
  setOnboardingSeen: (...args: unknown[]) => mockSetOnboardingSeen(...args),
}));

jest.mock("../../config/fonts", () => ({
  loadFonts: jest.fn().mockResolvedValue(undefined),
}));

import { act, renderHook, waitFor } from "@testing-library/react-native";

import { useAuthStore } from "../../store/authStore";
import { useAppStore } from "../../store/appStore";
import { useAppBootstrap } from "../useAppBootstrap";

const studentProfile = { is_setup_completed: true } as never;
const user = { id: 1, email: "student@example.com" } as never;

const authState = (overrides: Partial<ReturnType<typeof mockUseAuth>> = {}) => ({
  isAuthenticated: false,
  restoreSession: jest.fn().mockResolvedValue(false),
  studentProfile: null,
  ...overrides,
});

describe("useAppBootstrap", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetOnboardingSeen.mockResolvedValue(true);
    mockSetOnboardingSeen.mockResolvedValue(undefined);
    useAuthStore.getState().clearAuth();
    useAppStore.setState({ hasCompletedSubjectsSelection: false });
  });

  it("resolves to unauthenticated when there is no session to restore", async () => {
    mockUseAuth.mockReturnValue(authState());

    const { result } = renderHook(() => useAppBootstrap());

    await waitFor(() => expect(result.current.status).toBe("unauthenticated"));
  });

  it("routes a missing profile to setup and keeps network failures retryable", async () => {
    mockUseAuth.mockReturnValue(authState({ isAuthenticated: true }));
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    mockGetStudentProfileApi.mockRejectedValueOnce({ code: "NETWORK", message: "private detail" })
      .mockRejectedValueOnce({ code: "NOT_FOUND", message: "missing" });
    const { result } = renderHook(() => useAppBootstrap());
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error?.message).not.toContain("private detail");
    act(() => result.current.retryBootstrap());
    await waitFor(() => expect(result.current.status).toBe("needs_profile_setup"));
    expect(mockGetUserSubjectsApi).not.toHaveBeenCalled();
  });

  it("routes to profile setup when the restored student has not completed it", async () => {
    mockUseAuth.mockReturnValue(
      authState({ isAuthenticated: true, restoreSession: jest.fn().mockResolvedValue(true) }),
    );
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    mockGetStudentProfileApi.mockResolvedValue({ is_setup_completed: false });

    const { result } = renderHook(() => useAppBootstrap());

    await waitFor(() => expect(result.current.status).toBe("needs_profile_setup"));
  });

  it("routes to subject selection when the profile is complete but no subjects are chosen", async () => {
    mockUseAuth.mockReturnValue(
      authState({ isAuthenticated: true, restoreSession: jest.fn().mockResolvedValue(true) }),
    );
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    useAuthStore.getState().setStudentProfile(studentProfile);
    mockGetUserSubjectsApi.mockResolvedValue({ count: 0, results: [] });

    const { result } = renderHook(() => useAppBootstrap());

    await waitFor(() => expect(result.current.status).toBe("needs_subject_selection"));
  });

  it("is ready when the profile is complete and at least one subject exists", async () => {
    mockUseAuth.mockReturnValue(
      authState({ isAuthenticated: true, restoreSession: jest.fn().mockResolvedValue(true) }),
    );
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    useAuthStore.getState().setStudentProfile(studentProfile);
    mockGetUserSubjectsApi.mockResolvedValue({ count: 1, results: [{ id: 1 }] });

    const { result } = renderHook(() => useAppBootstrap());

    await waitFor(() => expect(result.current.status).toBe("ready"));
  });

  it("surfaces a bootstrap error instead of crashing, and retryBootstrap re-runs it", async () => {
    mockUseAuth.mockReturnValue(
      authState({ isAuthenticated: true, restoreSession: jest.fn().mockResolvedValue(true) }),
    );
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    useAuthStore.getState().setStudentProfile(studentProfile);
    mockGetUserSubjectsApi.mockRejectedValueOnce({ code: "SERVER", message: "خلل" });
    mockGetUserSubjectsApi.mockResolvedValueOnce({ count: 1, results: [{ id: 1 }] });

    const { result } = renderHook(() => useAppBootstrap());

    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error?.code).toBe("SERVER");

    act(() => result.current.retryBootstrap());

    await waitFor(() => expect(result.current.status).toBe("ready"));
  });

  it("persists that onboarding was seen", async () => {
    mockGetOnboardingSeen.mockResolvedValue(false);
    mockUseAuth.mockReturnValue(authState());

    const { result } = renderHook(() => useAppBootstrap());

    await waitFor(() => expect(result.current.hasSeenOnboarding).toBe(false));

    act(() => result.current.markOnboardingSeen());

    expect(result.current.hasSeenOnboarding).toBe(true);
    expect(mockSetOnboardingSeen).toHaveBeenCalledTimes(1);
  });
});
