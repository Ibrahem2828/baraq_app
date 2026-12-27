import { appVersion } from "./appInfo";

export type AppEnvironment = "development" | "staging" | "production";

const API_VERSION_SUFFIX = "/api/v1";
const forbiddenProductionHosts = ["localhost", "127.0.0.1", "sslip.io"];

const trimTrailingSlashes = (value: string): string => value.replace(/\/+$/, "");

export const normalizeApiBaseUrl = (rawValue: string, environment: AppEnvironment): string => {
  const value = rawValue.trim();

  if (!value) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured.");
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("EXPO_PUBLIC_API_BASE_URL must be an absolute URL.");
  }

  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("API origin cannot include credentials, query or fragment.");
  }
  if (environment === "staging" && ["baraqapp.com", "www.baraqapp.com", "api.baraqapp.com",
    "web.baraqapp.com", "dashboard.baraqapp.com"].includes(parsed.hostname.toLowerCase().replace(/\.$/, ""))) {
    throw new Error("Production API is not allowed in staging.");
  }
  if (environment !== "development" && parsed.protocol !== "https:") {
    throw new Error("Release and staging APIs must use HTTPS.");
  }

  if (
    environment !== "development" &&
    forbiddenProductionHosts.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`),
    )
  ) {
    throw new Error("Production API host is not allowed.");
  }

  const normalized = trimTrailingSlashes(value);
  const withoutVersion = normalized.endsWith(API_VERSION_SUFFIX)
    ? normalized.slice(0, -API_VERSION_SUFFIX.length)
    : normalized;

  if (withoutVersion.includes(`${API_VERSION_SUFFIX}/`)) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL must not contain a nested /api/v1 prefix.");
  }

  return trimTrailingSlashes(withoutVersion);
};

const rawEnvironment = process.env.EXPO_PUBLIC_APP_ENV?.trim();
export const APP_ENV: AppEnvironment =
  rawEnvironment === "production" || rawEnvironment === "staging" || rawEnvironment === "development"
    ? rawEnvironment
    : __DEV__
      ? "development"
      : "production";

export const API_BASE_URL = normalizeApiBaseUrl(
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "",
  APP_ENV,
);

export const env = {
  API_BASE_URL,
  APP_ENV,
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME ?? "Baraq",
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION ?? appVersion,
  // Optional: a collector endpoint (e.g. a Sentry ingest URL, or your own
  // logging endpoint) that receives error reports in production. Errors are
  // only ever logged locally when this is unset -- see
  // src/services/observability/setup.ts.
  ERROR_REPORTING_URL: process.env.EXPO_PUBLIC_ERROR_REPORTING_URL ?? "",
} as const;
