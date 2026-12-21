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

export function verificationFeedback(error: Pick<AppError, "code">) {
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
