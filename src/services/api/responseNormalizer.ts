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
