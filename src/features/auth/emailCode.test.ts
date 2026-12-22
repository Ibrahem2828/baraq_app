import { createCodeGate, normalizeEmailCode, retryDelay, secondsLeft, verificationFeedback } from "./emailCode";
import { validPhone, validResetParameter, validStudyHours } from "./authFeedback";

test("normalizes Arabic, Persian and ASCII digits without losing zeros", () => {
  expect(normalizeEmailCode("٠١٢٣٤٥")).toBe("012345");
  expect(normalizeEmailCode("۰۱2٣۴٥")).toBe("012345");
  expect(normalizeEmailCode("x١٢")).toBe("12");
  expect(normalizeEmailCode("0123456")).toBe("012345");
});

test("verification and resend cannot overlap, even before rerender", async () => {
  const run = createCodeGate();
  const other = jest.fn(async () => {});
  let finish!: () => void;
  const first = run(() => new Promise<void>(resolve => { finish = resolve; }));
  await run(other);
  expect(other).not.toHaveBeenCalled();
  finish();
  await first;
  await expect(run(async () => { throw new Error("offline"); })).rejects.toThrow("offline");
  await run(other);
  expect(other).toHaveBeenCalledTimes(1);
});

test("resend deadline tolerates suspension and honors numeric retry delays", () => {
  expect(secondsLeft(60000, 100)).toBe(60);
  expect(secondsLeft(60000, 59999)).toBe(1);
  expect(secondsLeft(60000, 66000)).toBe(0);
  expect(retryDelay(92.1)).toBe(93);
  expect(retryDelay()).toBe(60);
  expect(retryDelay(Infinity)).toBe(60);
  expect(verificationFeedback({ code: "VALIDATION" })).toContain("انتهت صلاحيته");
  expect(verificationFeedback({ code: "NETWORK" })).toContain("الاتصال");
  expect(verificationFeedback({ code: "VALIDATION", backendCode: "otp_expired" })).toContain("اطلب رمزًا جديدًا");
  expect(verificationFeedback({ code: "VALIDATION", backendCode: "otp_too_many_attempts" })).toContain("تجاوزت");
  expect(verificationFeedback({ code: "VALIDATION", backendCode: "otp_invalid" })).toContain("غير صحيح");
  expect(verificationFeedback({ code: "VALIDATION", backendCode: "otp_invalid" })).not.toContain("انتهت");
});

test("validates optional academic hours, phone numbers and link format", () => {
  for (const value of [undefined, "", "1", "٢٤", "۱۲"]) expect(validStudyHours(value)).toBe(true);
  for (const value of ["0", "٢٥", "1e1", "1.2", "-2"]) expect(validStudyHours(value)).toBe(false);
  expect(validPhone("+٩٦٣ ٩٩٩٩٩٩٩")).toBe(true);
  expect(validPhone("abc1234567")).toBe(false);
  expect(validResetParameter(undefined)).toBe(false);
  expect(validResetParameter("a_b-C")).toBe(true);
  expect(validResetParameter("a".repeat(257))).toBe(false);
});
