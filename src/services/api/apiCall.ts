import { normalizeApiError, type NormalizedApiError } from "./errorNormalizer";

/**
 * Runs one API request and rejects with a NormalizedApiError, so every query and mutation exposes
 * the same typed error shape (code, message, status, fieldErrors, backendCode, retryAfterSeconds).
 *
 * `apiCall(() => getThing(id))` for requests with arguments, `apiCall(getThing)` for zero-arg ones.
 * Successful values pass through untouched; failures are never re-thrown raw.
 */
export const apiCall = async <T>(operation: () => Promise<T>): Promise<T> => {
  try {
    return await operation();
  } catch (error) {
    throw normalizeApiError(error);
  }
};

/** Error type carried by query and mutation results wrapped with `apiCall`. */
export type ApiError = NormalizedApiError;
