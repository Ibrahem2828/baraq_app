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
}));

jest.mock("../../auth/sessionCleanup", () => ({
  clearLocalSession: jest.fn(),
}));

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
    mockedClearLocalSession = require("../../auth/sessionCleanup").clearLocalSession;
    mockedReportError = require("../../observability").reportError;

    mockedGetState.mockReturnValue({
      accessToken: "stored-access-token",
      refreshToken: "stored-refresh-token",
      setTokens: jest.fn(),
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

  it("clears the local session and reports the failure when the refresh call itself fails", async () => {
    const refreshFailure = new Error("refresh endpoint down");
    rawApiClient.post.mockRejectedValue(refreshFailure);
    const originalRequest = { method: "get", headers: {} };
    const error = { response: { status: 401 }, config: originalRequest };

    await expect(responseErrorInterceptor(error)).rejects.toBe(refreshFailure);
    expect(mockedClearLocalSession).toHaveBeenCalledTimes(1);
    expect(mockedReportError).toHaveBeenCalledWith(
      expect.objectContaining({ name: "auth_refresh_failed" }),
    );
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
