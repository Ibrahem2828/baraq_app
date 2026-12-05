import type { AccountDeletionAdapter } from "../types";
import { accountDeletionErrorMessage, executeAccountDeletion, unavailableAccountDeletionAdapter } from "../service";

describe("account deletion service", () => {
  it("fails closed without sending a guessed request", async () => {
    await expect(executeAccountDeletion(unavailableAccountDeletionAdapter, {})).rejects.toMatchObject({
      message: expect.stringContaining("غير متاح"),
    });
  });

  it("clears local state only after backend success", async () => {
    const adapter: AccountDeletionAdapter = { deleteAccount: jest.fn().mockResolvedValue({ deleted: true }) };
    const cleanup = jest.fn().mockResolvedValue(undefined);

    await expect(executeAccountDeletion(adapter, { password: "secret" }, cleanup)).resolves.toEqual({ deleted: true });
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("preserves the session when backend deletion fails", async () => {
    const adapter: AccountDeletionAdapter = { deleteAccount: jest.fn().mockRejectedValue({ code: "CONFLICT", message: "active subscription", status: 409 }) };
    const cleanup = jest.fn().mockResolvedValue(undefined);

    await expect(executeAccountDeletion(adapter, {}, cleanup)).rejects.toMatchObject({ code: "CONFLICT" });
    expect(cleanup).not.toHaveBeenCalled();
  });

  it.each([
    ["VALIDATION", "تحقق"],
    ["UNAUTHORIZED", "الجلسة"],
    ["FORBIDDEN", "هويتك"],
    ["CONFLICT", "الاشتراك"],
    ["RATE_LIMIT", "محاولات"],
    ["SERVER", "الخادم"],
    ["UNKNOWN", "مخصص"],
  ] as const)("maps %s into an actionable Arabic message", (code, expected) => {
    expect(accountDeletionErrorMessage({ code, message: code === "VALIDATION" ? "تحقق" : "مخصص" })).toContain(expected);
  });
});
