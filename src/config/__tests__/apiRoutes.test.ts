import { apiRoutes } from "../apiRoutes";

describe("apiRoutes", () => {
  it("builds every dynamic route with a stable trailing slash", () => {
    const visit = (value: unknown): void => {
      if (typeof value === "function") {
        const route = (value as (id: string) => string)("abc-123");
        expect(route).toMatch(/^\/api\/v1\//);
        expect(route).toMatch(/\/$/);
        return;
      }
      if (value && typeof value === "object") Object.values(value).forEach(visit);
    };

    visit(apiRoutes);
  });

  it("keeps the rasheed API compatibility key", () => {
    expect(apiRoutes.studentSources.useWithRasheed(7)).toBe(
      "/api/v1/student-sources/7/use-with-rasheed/",
    );
  });

  it("uses the canonical registration OTP endpoints", () => {
    expect(apiRoutes.auth.verifyEmail).toBe("/api/v1/auth/verify-email/");
    expect(apiRoutes.auth.resendOtp).toBe("/api/v1/auth/resend-otp/");
  });

  it("keeps wallet and checkout endpoints in the route registry", () => {
    expect(apiRoutes.subscriptions.wallet).toBe("/api/v1/subscriptions/wallet/");
    expect(apiRoutes.subscriptions.checkout).toBe("/api/v1/subscriptions/wallet/checkout/");
    expect(apiRoutes.subscriptions.receipts).toBe("/api/v1/subscriptions/wallet/receipts/");
  });
});
