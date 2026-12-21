export type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type EnvelopeResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const isPaginatedResponse = <T>(value: unknown): value is PaginatedResponse<T> => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.count === "number" &&
    Array.isArray(value.results) &&
    "next" in value &&
    "previous" in value
  );
};

export const isEnvelopeResponse = <T>(value: unknown): value is EnvelopeResponse<T> => {
  if (!isRecord(value)) {
    return false;
  }

  return typeof value.success === "boolean" && "data" in value;
};

export const unwrapEnvelope = <T>(value: T | EnvelopeResponse<T>): T =>
  isEnvelopeResponse<T>(value) ? value.data : value;

/**
 * Normalizes any list response into a page.
 *
 * The backend renders a DRF page as `{ success, data: [...], meta: { count, next, previous } }`
 * (EnvelopeJSONRenderer). `unwrapEnvelope` alone would drop `meta`, so list endpoints must use
 * this helper. It also accepts a raw DRF page and a bare array (non-paginated endpoints).
 * Anything else is a contract violation and throws; it is never turned into an empty list.
 */
export const unwrapPage = <T>(value: unknown): PaginatedResponse<T> => {
  if (isPaginatedResponse<T>(value)) {
    return value;
  }

  const payload: unknown = isEnvelopeResponse<unknown>(value) ? value.data : value;

  if (isPaginatedResponse<T>(payload)) {
    return payload;
  }

  if (!Array.isArray(payload)) {
    throw new Error("Unexpected list response: expected a page or an array.");
  }

  const meta = isRecord(value) && isRecord(value.meta) ? value.meta : undefined;
  const count = meta && typeof meta.count === "number" ? meta.count : payload.length;
  const next = meta && typeof meta.next === "string" ? meta.next : null;
  const previous = meta && typeof meta.previous === "string" ? meta.previous : null;

  return { count, next, previous, results: payload as T[] };
};
