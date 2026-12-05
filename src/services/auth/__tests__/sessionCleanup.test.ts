/* eslint-disable import/first -- jest.mock() factories must be declared before the modules they mock are imported. */
const mockClearTokens = jest.fn();
jest.mock("../../api/tokenStorage", () => ({
  clearTokens: (...args: unknown[]) => mockClearTokens(...args),
}));

const mockClearActiveAIJobs = jest.fn();
jest.mock("../../../features/aiJobs/storage/activeAIJobsStorage", () => ({
  clearActiveAIJobs: (...args: unknown[]) => mockClearActiveAIJobs(...args),
}));

const mockQueryClientClear = jest.fn();
jest.mock("../../queryClient", () => ({
  queryClient: { clear: (...args: unknown[]) => mockQueryClientClear(...args) },
}));

import { useAuthStore } from "../../../store/authStore";
import { clearLocalSession } from "../sessionCleanup";

describe("clearLocalSession", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.getState().setSession({
      accessToken: "a",
      refreshToken: "r",
      user: { id: 1, email: "student@example.com" } as never,
    });
  });

  it("clears tokens, AI job storage, the auth store, and the query cache", async () => {
    mockClearTokens.mockResolvedValue(undefined);
    mockClearActiveAIJobs.mockResolvedValue(undefined);

    await clearLocalSession();

    expect(mockClearTokens).toHaveBeenCalledTimes(1);
    expect(mockClearActiveAIJobs).toHaveBeenCalledTimes(1);
    expect(mockQueryClientClear).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it("still clears the auth store and cache when clearing storage fails", async () => {
    mockClearTokens.mockRejectedValue(new Error("secure store unavailable"));
    mockClearActiveAIJobs.mockResolvedValue(undefined);

    await expect(clearLocalSession()).rejects.toThrow("secure store unavailable");

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(mockQueryClientClear).toHaveBeenCalledTimes(1);
  });

  it("coalesces concurrent calls into a single cleanup run", async () => {
    let resolveClear!: () => void;
    mockClearTokens.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveClear = resolve;
      }),
    );
    mockClearActiveAIJobs.mockResolvedValue(undefined);

    const first = clearLocalSession();
    const second = clearLocalSession();

    resolveClear();
    await Promise.all([first, second]);

    expect(mockClearTokens).toHaveBeenCalledTimes(1);
    expect(mockQueryClientClear).toHaveBeenCalledTimes(1);
  });
});
