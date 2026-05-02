import axios from "axios";

export type NormalizedApiError = {
  message: string;
  code?: string;
  status?: number;
  errors?: unknown;
};

const DEFAULT_ERROR_MESSAGE = "حدث خطأ غير متوقع. حاول مرة أخرى.";
const NETWORK_ERROR_MESSAGE =
  "تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت أو رابط الخادم.";
const TIMEOUT_ERROR_MESSAGE =
  "استغرق الاتصال بالخادم وقتًا أطول من المتوقع. حاول مرة أخرى.";
const UNAUTHORIZED_ERROR_MESSAGE =
  "انتهت صلاحية الجلسة أو بيانات الدخول غير صحيحة. سجّل الدخول من جديد.";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const asNonEmptyString = (value: unknown): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalizedValue = value.trim();
  return normalizedValue.length > 0 ? normalizedValue : undefined;
};

const extractFieldErrorMessage = (value: unknown): string | undefined => {
  if (Array.isArray(value)) {
    return value.map(asNonEmptyString).find(Boolean);
  }

  if (isRecord(value)) {
    return Object.values(value).map(extractFieldErrorMessage).find(Boolean);
  }

  return asNonEmptyString(value);
};

export const normalizeApiError = (error: unknown): NormalizedApiError => {
  if (isRecord(error) && asNonEmptyString(error.message)) {
    return {
      message: asNonEmptyString(error.message) ?? DEFAULT_ERROR_MESSAGE,
      code: asNonEmptyString(error.code),
      status: typeof error.status === "number" ? error.status : undefined,
      errors: error.errors,
    };
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data;

    if (!error.response) {
      if (error.code === "ECONNABORTED") {
        return {
          message: TIMEOUT_ERROR_MESSAGE,
          code: error.code,
          status,
        };
      }

      return {
        message:
          asNonEmptyString(error.message) === "Network Error"
            ? NETWORK_ERROR_MESSAGE
            : asNonEmptyString(error.message) ?? DEFAULT_ERROR_MESSAGE,
        status,
      };
    }

    if (isRecord(data)) {
      const nestedErrors = data.errors ?? data;
      const fieldErrorMessage = extractFieldErrorMessage(nestedErrors);

      return {
        message:
          asNonEmptyString(data.message) ??
          asNonEmptyString(data.detail) ??
          asNonEmptyString(data.error) ??
          fieldErrorMessage ??
          (status === 401 ? UNAUTHORIZED_ERROR_MESSAGE : undefined) ??
          DEFAULT_ERROR_MESSAGE,
        code: asNonEmptyString(data.code),
        status,
        errors: nestedErrors,
      };
    }

    return {
      message: asNonEmptyString(error.message) ?? DEFAULT_ERROR_MESSAGE,
      status,
      errors: data,
    };
  }

  if (error instanceof Error) {
    return {
      message: asNonEmptyString(error.message) ?? DEFAULT_ERROR_MESSAGE,
    };
  }

  if (typeof error === "string") {
    return {
      message: error,
    };
  }

  return {
    message: DEFAULT_ERROR_MESSAGE,
  };
};
