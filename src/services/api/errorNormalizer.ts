import axios from "axios";

export type NormalizedApiError = {
  message: string;
  code?: string;
  status?: number;
  errors?: unknown;
};

const DEFAULT_ERROR_MESSAGE = "حدث خطأ غير متوقع. حاول مرة أخرى.";
const NETWORK_ERROR_MESSAGE = "تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت أو رابط الخادم.";
const TIMEOUT_ERROR_MESSAGE = "انتهت مهلة الاتصال بالخادم.";
const UNAUTHORIZED_ERROR_MESSAGE = "بيانات الدخول غير صحيحة أو انتهت الجلسة.";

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

const isGenericValidationMessage = (value?: string): boolean =>
  !value ? false : ["validation error", "invalid input", "bad request"].includes(value.trim().toLowerCase());

export const normalizeApiError = (error: unknown): NormalizedApiError => {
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
        code: error.code,
        status,
      };
    }

    if (status === 401) {
      return {
        message: UNAUTHORIZED_ERROR_MESSAGE,
        code: asNonEmptyString(isRecord(data) ? data.code : undefined) ?? error.code,
        status,
        errors: data,
      };
    }

    if (isRecord(data)) {
      const nestedErrors = data.errors ?? data;
      const fieldErrorMessage = extractFieldErrorMessage(nestedErrors);
      const explicitMessage =
        asNonEmptyString(data.detail) ?? asNonEmptyString(data.error) ?? asNonEmptyString(data.message);
      const genericMessage = isGenericValidationMessage(explicitMessage);

      return {
        message: genericMessage
          ? fieldErrorMessage ?? explicitMessage ?? DEFAULT_ERROR_MESSAGE
          : explicitMessage ?? fieldErrorMessage ?? DEFAULT_ERROR_MESSAGE,
        code: asNonEmptyString(data.code) ?? error.code,
        status,
        errors: nestedErrors,
      };
    }

    return {
      message: asNonEmptyString(error.message) ?? DEFAULT_ERROR_MESSAGE,
      code: error.code,
      status,
      errors: data,
    };
  }

  if (isRecord(error) && asNonEmptyString(error.message)) {
    return {
      message: asNonEmptyString(error.message) ?? DEFAULT_ERROR_MESSAGE,
      code: asNonEmptyString(error.code),
      status: typeof error.status === "number" ? error.status : undefined,
      errors: error.errors,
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
