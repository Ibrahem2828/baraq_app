import { useAuthStore } from "../authStore";

const user = { id: 1, email: "user@baraqapp.com", full_name: "طالب", role: "student" as const };

describe("authStore", () => {
  afterEach(() => useAuthStore.getState().clearAuth());

  it("moves through session, token, profile, and clear transitions", () => {
    useAuthStore.getState().setSession({ accessToken: "a", refreshToken: "r", user });
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, accessToken: "a", user });
    useAuthStore.getState().setTokens({ accessToken: "a2", refreshToken: "r2" });
    useAuthStore.getState().setAccessToken("a3");
    useAuthStore.getState().setStudentProfile(null);
    useAuthStore.getState().setIsSessionRestoring(true);
    useAuthStore.getState().setUser({ ...user, full_name: "طالب جديد" });
    expect(useAuthStore.getState()).toMatchObject({ accessToken: "a3", isSessionRestoring: true, isAuthenticated: true });
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState()).toMatchObject({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isSessionRestoring: false });
  });

  it("does not authenticate token-only state", () => {
    useAuthStore.getState().setTokens({ accessToken: "a", refreshToken: "r" });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
