import { normalizeApiError, type AppError } from "../api/errorNormalizer";

export class NoRefreshTokenError extends Error {
  constructor() {
    super("No refresh token is available.");
    this.name = "NoRefreshTokenError";
  }
}

export class StaleSessionRefreshError extends Error {
  constructor() {
    super("The session ended while the token refresh was in flight.");
    this.name = "StaleSessionRefreshError";
  }
}

/**
 * True only when the backend rejected the refresh token itself (400/401:
 * invalid, expired or blacklisted), or there is no refresh token at all.
 * Network errors, timeouts, 429 and 5xx are transient and must not end the
 * session.
 */
export const isRefreshTokenRejected = (
  error: unknown,
  normalized: AppError = normalizeApiError(error),
): boolean =>
  error instanceof NoRefreshTokenError ||
  normalized.code === "UNAUTHORIZED" ||
  normalized.status === 400 ||
  normalized.status === 401;
