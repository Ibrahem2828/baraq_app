import type { AppError } from "../../services/api/errorNormalizer";

// Never interpolate transport details, email addresses, codes or reset parameters.
export function authFeedback(error: Pick<AppError, "code">, fallback: string) {
  switch (error.code) {
    case "NETWORK": return "تعذّر الاتصال. تحقّق من الإنترنت ثم أعد المحاولة.";
    case "TIMEOUT": return "انتهت مهلة الاتصال. حاول مرة أخرى.";
    case "RATE_LIMIT": return "طلبات كثيرة. انتظر قليلًا قبل المحاولة مجددًا.";
    case "SERVER": return "الخدمة غير متاحة مؤقتًا. حاول لاحقًا.";
    default: return fallback;
  }
}

export function asciiDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
}

export function validPhone(value: string | undefined) {
  return !value || /^[0-9+\-\s()]{7,20}$/.test(asciiDigits(value));
}

export function validStudyHours(value: string | undefined) {
  if (!value) return true;
  const digits = asciiDigits(value);
  return /^\d+$/.test(digits) && Number(digits) >= 1 && Number(digits) <= 24;
}

export function validResetParameter(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,256}$/.test(value);
}
