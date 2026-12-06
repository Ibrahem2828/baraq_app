import axios from "axios";

export interface ApiFieldErrors { [field: string]: string[]; }

export type AppErrorCode = "NETWORK" | "TIMEOUT" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "CONFLICT" | "PAYLOAD_TOO_LARGE" | "RATE_LIMIT" | "SERVER" | "UNKNOWN";

export interface AppError {
  code: AppErrorCode;
  message: string;
  status?: number;
  fieldErrors?: ApiFieldErrors;
  requestId?: string;
  retryAfterSeconds?: number;
  backendCode?: string;
}

export type NormalizedApiError = AppError;

const messages: Record<AppErrorCode, string> = {
  NETWORK: "تعذر الاتصال بالإنترنت. تحقّق من الشبكة ثم أعد المحاولة.",
  TIMEOUT: "انتهت مهلة الاتصال بالخادم. حاول مرة أخرى.",
  UNAUTHORIZED: "انتهت الجلسة أو لم تعد صالحة. سجّل الدخول مجددًا.",
  FORBIDDEN: "لا تملك الصلاحية أو الاشتراك اللازم لتنفيذ هذا الإجراء.",
  NOT_FOUND: "العنصر المطلوب غير موجود أو لم يعد متاحًا.",
  VALIDATION: "تحقّق من البيانات المدخلة ثم أعد المحاولة.",
  CONFLICT: "يتعارض الطلب مع الحالة الحالية. حدّث الصفحة ثم حاول مرة أخرى.",
  PAYLOAD_TOO_LARGE: "حجم الملف أو البيانات أكبر من الحد المسموح.",
  RATE_LIMIT: "تم تجاوز حد الاستخدام مؤقتًا. حاول لاحقًا.",
  SERVER: "حدث خلل في الخادم. حاول مرة أخرى لاحقًا.",
  UNKNOWN: "حدث خطأ غير متوقع. حاول مرة أخرى.",
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const asString = (value: unknown): string | undefined => typeof value === "string" && value.trim() ? value.trim() : undefined;
const readMessage = (data: unknown): string | undefined => isRecord(data) ? asString(data.detail) ?? asString(data.message) ?? asString(data.error) : undefined;

const toFieldErrors = (data: unknown): ApiFieldErrors | undefined => {
  if (!isRecord(data)) return undefined;
  const candidate = isRecord(data.errors) ? data.errors : data;
  const result: ApiFieldErrors = {};
  Object.entries(candidate).forEach(([field, value]) => {
    if (["detail", "message", "error", "code", "success"].includes(field)) return;
    const values = Array.isArray(value) ? value : [value];
    const items = values.filter((item): item is string => typeof item === "string" && Boolean(item.trim()));
    if (items.length) result[field] = items;
  });
  return Object.keys(result).length ? result : undefined;
};

const firstFieldMessage = (fieldErrors?: ApiFieldErrors): string | undefined => fieldErrors ? Object.values(fieldErrors).flat().find(Boolean) : undefined;
const readBackendCode = (data: unknown): string | undefined => {
  if (!isRecord(data)) return undefined;
  const direct = data.error_code;
  if (typeof direct === "string") return direct;
  if (Array.isArray(direct)) return direct.find((value): value is string => typeof value === "string");
  if (isRecord(data.errors)) {
    const nested = data.errors.error_code;
    if (typeof nested === "string") return nested;
    if (Array.isArray(nested)) return nested.find((value): value is string => typeof value === "string");
  }
  // Django's canonical error envelope exposes its stable domain/status code here.
  return asString(data.code);
};
const codeForStatus = (status?: number): AppErrorCode => {
  if (status === 400 || status === 422) return "VALIDATION";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "CONFLICT";
  if (status === 413) return "PAYLOAD_TOO_LARGE";
  if (status === 429) return "RATE_LIMIT";
  if (status && status >= 500) return "SERVER";
  return "UNKNOWN";
};
const retryAfterSeconds = (value: string | undefined): number | undefined => {
  const seconds = Number(value);
  return value && Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
};

export const isAppError = (value: unknown): value is AppError =>
  isRecord(value) && typeof value.code === "string" && Object.prototype.hasOwnProperty.call(messages, value.code) && typeof value.message === "string";

export const normalizeApiError = (error: unknown): AppError => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      const code: AppErrorCode = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT" ? "TIMEOUT" : "NETWORK";
      return { code, message: messages[code] };
    }
    const status = error.response.status;
    const code = codeForStatus(status);
    const fieldErrors = toFieldErrors(error.response.data);
    const headers = error.response.headers;
    return {
      code,
      status,
      fieldErrors,
      requestId: asString(headers["x-request-id"]) ?? asString(headers["x-correlation-id"]),
      retryAfterSeconds: retryAfterSeconds(asString(headers["retry-after"])),
      backendCode: readBackendCode(error.response.data),
      message: (code === "VALIDATION" ? firstFieldMessage(fieldErrors) : undefined) ?? readMessage(error.response.data) ?? messages[code],
    };
  }
  if (isAppError(error)) return error;
  if (error instanceof Error && error.message.trim()) return { code: "UNKNOWN", message: error.message };
  return { code: "UNKNOWN", message: messages.UNKNOWN };
};
