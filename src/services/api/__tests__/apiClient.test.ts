import { AxiosHeaders } from "axios";
import { apiRoutes } from "../../../config/apiRoutes";

// axios.create() is called twice at module load (rawApiClient, then the
// exported apiClient). We capture every created instance in order so the
// test can drive rawApiClient's `post` (used only by refreshAuthTokens)
// independently of apiClient's own interceptors. Real axios instances are
// themselves callable (`apiClient(config)` re-issues a request), so each
// fake instance must be a jest.fn() with the extra properties attached,
// not a plain object.
type FakeAxiosInstance = jest.Mock & {
  post: jest.Mock;
  interceptors: {
    request: { use: jest.Mock };
    response: { use: jest.Mock };
  };
};

// jest.mock factories are hoisted above imports and may only reference
// variables named with a `mock` prefix.
const mockInstances: FakeAxiosInstance[] = [];

jest.mock("axios", () => {
  const actual = jest.requireActual("axios");
  const mockMakeInstance = (): FakeAxiosInstance => {
    const instance = jest.fn() as FakeAxiosInstance;
    instance.post = jest.fn();
    instance.interceptors = {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    };
    mockInstances.push(instance);
    return instance;
  };
  return {
    __esModule: true,
    ...actual,
    default: {
      ...actual.default,
      create: jest.fn(() => mockMakeInstance()),
    },
  };
});

jest.mock("../../../store/authStore", () => ({
  useAuthStore: { getState: jest.fn() },
}));

jest.mock("../tokenStorage", () => ({
  getAccessToken: jest.fn(),
  getRefreshToken: jest.fn(),
  saveTokens: jest.fn(),
  clearTokens: jest.fn(),
}));

// Real generation semantics (clearLocalSession bumps it) with mocked side effects.
jest.mock("../../auth/sessionCleanup", () => {
  let generation = 0;
  const bumpSessionGeneration = jest.fn(() => {
    generation += 1;
    return generation;
  });
  return {
    getSessionGeneration: jest.fn(() => generation),
    bumpSessionGeneration,
    clearLocalSession: jest.fn(async () => {
      bumpSessionGeneration();
    }),
  };
});

// Shape-compatible with axios.isAxiosError() so errorNormalizer treats it as an HTTP/transport error.
const mockAxiosError = (status?: number, code?: string) => ({
  isAxiosError: true,
  code,
  message: status ? `Request failed with status ${status}` : "Network Error",
  response: status ? { status, data: {}, headers: {} } : undefined,
});

jest.mock("../../observability", () => ({
  reportError: jest.fn(),
}));

// Every mocked dependency (including the SUT itself) is (re)required fresh
// inside beforeEach, AFTER jest.resetModules(). This is deliberate: apiClient
// keeps its single-flight `refreshPromise` as module-level state, so each
// test needs a genuinely fresh module instance -- and that means every mock
// it closes over (authStore, tokenStorage, ...) must also be re-fetched via
// require() at that same point, since a top-level `import` binding would
// still point at the pre-reset instance.
describe("apiClient interceptors", () => {
  let rawApiClient: FakeAxiosInstance;
  let apiClient: FakeAxiosInstance;
  let requestInterceptor: (config: Record<string, unknown>) => Promise<Record<string, unknown>>;
  let responseErrorInterceptor: (error: unknown) => Promise<unknown>;
  let refreshAuthTokens: () => Promise<{ accessToken: string; refreshToken: string }>;
  let mockedGetState: jest.Mock;
  let mockedGetAccessToken: jest.Mock;
  let mockedGetRefreshToken: jest.Mock;
  let mockedSaveTokens: jest.Mock;
  let mockedClearTokens: jest.Mock;
  let mockedBumpSessionGeneration: jest.Mock;
  let mockedSetTokens: jest.Mock;
  let mockedClearLocalSession: jest.Mock;
  let mockedReportError: jest.Mock;

  beforeEach(() => {
    jest.resetModules();
    mockInstances.length = 0;
    jest.clearAllMocks();

    /* eslint-disable @typescript-eslint/no-require-imports -- fresh module graph per test, see comment above */
    mockedGetState = require("../../../store/authStore").useAuthStore.getState;
    mockedGetAccessToken = require("../tokenStorage").getAccessToken;
    mockedGetRefreshToken = require("../tokenStorage").getRefreshToken;
    mockedSaveTokens = require("../tokenStorage").saveTokens;
    mockedClearTokens = require("../tokenStorage").clearTokens;
    mockedBumpSessionGeneration = require("../../auth/sessionCleanup").bumpSessionGeneration;
    mockedClearLocalSession = require("../../auth/sessionCleanup").clearLocalSession;
    mockedReportError = require("../../observability").reportError;

    mockedSetTokens = jest.fn();
    mockedGetState.mockReturnValue({
      accessToken: "stored-access-token",
      refreshToken: "stored-refresh-token",
      setTokens: mockedSetTokens,
    });
    mockedGetAccessToken.mockResolvedValue(null);
    mockedGetRefreshToken.mockResolvedValue(null);
    mockedSaveTokens.mockResolvedValue(undefined);

    const mod = require("../apiClient");
    /* eslint-enable @typescript-eslint/no-require-imports */
    refreshAuthTokens = mod.refreshAuthTokens;

    rawApiClient = mockInstances[0];
    apiClient = mockInstances[1];
    requestInterceptor = apiClient.interceptors.request.use.mock.calls[0][0];
    responseErrorInterceptor = apiClient.interceptors.response.use.mock.calls[0][1];
  });

  it("attaches a Bearer token from the auth store for a normal request", async () => {
    const config = await requestInterceptor({ headers: {} });
    const headers = AxiosHeaders.from(config.headers as never);
    expect(headers.get("Authorization")).toBe("Bearer stored-access-token");
  });

  it("strips any Authorization header for public auth routes (login/register/refresh)", async () => {
    const config = await requestInterceptor({ url: apiRoutes.auth.login, headers: { Authorization: "Bearer stale" } });
    const headers = AxiosHeaders.from(config.headers as never);
    expect(headers.has("Authorization")).toBe(false);
  });

  it("assigns a unique X-Request-ID when the caller didn't set one", async () => {
    const a = await requestInterceptor({ headers: {} });
    const b = await requestInterceptor({ headers: {} });
    const idA = AxiosHeaders.from(a.headers as never).get("X-Request-ID");
    const idB = AxiosHeaders.from(b.headers as never).get("X-Request-ID");
    expect(idA).toBeTruthy();
    expect(idA).not.toBe(idB);
  });

  it("retries a transient 503 exactly once for a safe (GET) request, then gives up", async () => {
    const originalRequest = { method: "get", headers: {} };
    const error = { response: { status: 503 }, config: originalRequest };
    apiClient.mockResolvedValue("retried-once");

    // First failure schedules exactly one retry (via calling apiClient(originalRequest) again).
    const retryPromise = responseErrorInterceptor(error);
    await expect(retryPromise).resolves.toBe("retried-once");
    expect(originalRequest).toMatchObject({ _transportRetryCount: 1 });
  });

  it("does not retry a transient error for an unsafe method (POST)", async () => {
    const originalRequest = { method: "post", headers: {} };
    const error = { response: { status: 503 }, config: originalRequest };
    await expect(responseErrorInterceptor(error)).rejects.toBe(error);
  });

  it("refreshes the token once and retries the original request on a 401", async () => {
    rawApiClient.post.mockResolvedValue({
      data: { access: "new-access-token", refresh: "new-refresh-token" },
    });
    const originalRequest = { method: "get", headers: {}, url: "/students/me/" };
    const error = { response: { status: 401 }, config: originalRequest };
    apiClient.mockResolvedValue("retried-with-new-token");

    await expect(responseErrorInterceptor(error)).resolves.toBe("retried-with-new-token");
    expect(rawApiClient.post).toHaveBeenCalledTimes(1);
    expect(mockedSaveTokens).toHaveBeenCalledWith({
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
    });
    expect(originalRequest).toMatchObject({ _authRetry: true });
  });

  it("does not attempt a second refresh for a request already marked _authRetry", async () => {
    const originalRequest = { method: "get", headers: {}, _authRetry: true };
    const error = { response: { status: 401 }, config: originalRequest };
    await expect(responseErrorInterceptor(error)).rejects.toBe(error);
    expect(rawApiClient.post).not.toHaveBeenCalled();
  });

  it("clears the local session and reports the failure when the refresh token is rejected (401)", async () => {
    rawApiClient.post.mockRejectedValue(mockAxiosError(401));
    const originalRequest = { method: "get", headers: {} };
    const error = { response: { status: 401 }, config: originalRequest };

    await expect(responseErrorInterceptor(error)).rejects.toMatchObject({ code: "UNAUTHORIZED", status: 401 });
    expect(mockedClearLocalSession).toHaveBeenCalledTimes(1);
    expect(mockedReportError).toHaveBeenCalledWith(
      expect.objectContaining({ name: "auth_refresh_failed" }),
    );
  });

  it("clears the local session when the refresh is rejected as invalid (400)", async () => {
    rawApiClient.post.mockRejectedValue(mockAxiosError(400));
    const error = { response: { status: 401 }, config: { method: "get", headers: {} } };

    await expect(responseErrorInterceptor(error)).rejects.toMatchObject({ status: 400 });
    expect(mockedClearLocalSession).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["rate limited (429)", mockAxiosError(429), "RATE_LIMIT"],
    ["a server error (500)", mockAxiosError(500), "SERVER"],
    ["a network error", mockAxiosError(undefined, "ERR_NETWORK"), "NETWORK"],
    ["a timeout", mockAxiosError(undefined, "ECONNABORTED"), "TIMEOUT"],
  ])("keeps tokens and rejects with the normalized error when the refresh is %s", async (_label, failure, code) => {
    rawApiClient.post.mockRejectedValue(failure);
    const originalRequest = { method: "get", headers: {}, url: "/students/me/" };
    const error = { response: { status: 401 }, config: originalRequest };

    await expect(responseErrorInterceptor(error)).rejects.toMatchObject({ code });
    expect(mockedClearLocalSession).not.toHaveBeenCalled();
    expect(mockedClearTokens).not.toHaveBeenCalled();
    expect(mockedSaveTokens).not.toHaveBeenCalled();
    expect(apiClient).not.toHaveBeenCalled();
    expect(mockedReportError).toHaveBeenCalledWith(
      expect.objectContaining({ name: "auth_refresh_failed" }),
    );
  });

  it("discards (does not persist) a refresh that resolves after the session generation changed", async () => {
    let resolvePost!: (value: unknown) => void;
    rawApiClient.post.mockReturnValue(
      new Promise((resolve) => {
        resolvePost = resolve;
      }),
    );
    const originalRequest = { method: "get", headers: {}, url: "/students/me/" };
    const pending = responseErrorInterceptor({ response: { status: 401 }, config: originalRequest });
    // Let the interceptor reach the network call.
    await Promise.resolve();

    mockedBumpSessionGeneration(); // logout / clearLocalSession while refresh is in flight
    resolvePost({ data: { access: "late-access", refresh: "late-refresh" } });

    await expect(pending).rejects.toBeTruthy();
    expect(mockedSaveTokens).not.toHaveBeenCalled();
    expect(mockedSetTokens).not.toHaveBeenCalled();
    expect(apiClient).not.toHaveBeenCalled();
    // The session was already ended locally; a stale refresh must not clear again.
    expect(mockedClearLocalSession).not.toHaveBeenCalled();
  });

  it("undoes the secure-store write when the session ends while saving refreshed tokens", async () => {
    rawApiClient.post.mockResolvedValue({ data: { access: "a2", refresh: "r2" } });
    mockedSaveTokens.mockImplementation(async () => {
      mockedBumpSessionGeneration();
    });

    await expect(refreshAuthTokens()).rejects.toThrow(/session ended/);
    expect(mockedClearTokens).toHaveBeenCalledTimes(1);
    expect(mockedSetTokens).not.toHaveBeenCalled();
  });

  it("de-duplicates concurrent refresh calls into a single upstream request (single-flight)", async () => {
    let resolvePost!: (value: unknown) => void;
    rawApiClient.post.mockReturnValue(
      new Promise((resolve) => {
        resolvePost = resolve;
      }),
    );

    const first = refreshAuthTokens();
    const second = refreshAuthTokens();
    resolvePost({ data: { access: "a1", refresh: "r1" } });

    const [firstResult, secondResult] = await Promise.all([first, second]);
    expect(rawApiClient.post).toHaveBeenCalledTimes(1);
    expect(firstResult).toEqual(secondResult);
  });

  it("rejects when there is no refresh token available anywhere", async () => {
    mockedGetState.mockReturnValue({ accessToken: null, refreshToken: null, setTokens: jest.fn() });
    mockedGetRefreshToken.mockResolvedValue(null);
    await expect(refreshAuthTokens()).rejects.toThrow("No refresh token is available.");
    expect(rawApiClient.post).not.toHaveBeenCalled();
  });
});
