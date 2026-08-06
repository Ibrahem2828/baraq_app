import { getPasswordResetLinkParams, isAllowedDeepLink } from "../deepLinks";

describe("password reset deep links", () => {
  it("accepts the explicit reset-password route with bounded opaque parameters", () => {
    const url = "baraq://reset-password?uid=student_1&token=opaque-token_2";
    expect(isAllowedDeepLink(url)).toBe(true);
    expect(getPasswordResetLinkParams(url)).toEqual({ uid: "student_1", token: "opaque-token_2" });
  });

  it.each([
    "https://reset-password?uid=student&token=token",
    "baraq://reset-password.evil?uid=student&token=token",
    "baraq://reset-password/extra?uid=student&token=token",
    "baraq://reset-password?uid=student",
    "baraq://reset-password?uid=student&token=contains space",
  ])("rejects an invalid or incomplete route: %s", (url) => {
    expect(isAllowedDeepLink(url)).toBe(false);
  });
});