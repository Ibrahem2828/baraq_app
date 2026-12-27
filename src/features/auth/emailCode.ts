import { asciiDigits, authFeedback } from "./authFeedback";
import type { AppError } from "../../services/api/errorNormalizer";

export function normalizeEmailCode(raw: string) {
  return asciiDigits(raw).replace(/\D/g, "").slice(0, 6);
}

// The local resend wait is independent of the server's code lifetime.
export function secondsLeft(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function retryDelay(seconds?: number) {
  return seconds !== undefined && Number.isFinite(seconds) && seconds > 0
    && seconds <= Number.MAX_SAFE_INTEGER / 1000 ? Math.ceil(seconds) : 60;
}

export function verificationFeedback(error: Pick<AppError, "code" | "backendCode">) {
  // The server states why a code was refused; say so, because "expired" and
  // "locked out" both need a new code while "mistyped" only needs a retry.
  if (error.backendCode === "otp_expired") {
    return "انتهت صلاحية الرمز. اطلب رمزًا جديدًا ثم أدخله.";
  }
  if (error.backendCode === "otp_too_many_attempts") {
    return "تجاوزت عدد المحاولات المسموح بها. اطلب رمزًا جديدًا.";
  }
  if (error.backendCode === "otp_invalid") {
    return "الرمز غير صحيح. راجع آخر رمز وصلك وأعد المحاولة.";
  }
  if (error.code === "VALIDATION" || error.code === "UNAUTHORIZED") {
    return "الرمز غير صحيح أو انتهت صلاحيته. راجع آخر رمز أو اطلب رمزًا جديدًا.";
  }
  return authFeedback(error, "تعذّر تأكيد البريد. أعد المحاولة.");
}

export function createCodeGate() {
  let busy = false;
  return async (operation: () => Promise<void>) => {
    if (busy) return;
    busy = true;
    try {
      await operation();
    } finally {
      busy = false;
    }
  };
}
