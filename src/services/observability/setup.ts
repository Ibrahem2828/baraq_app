import { Platform } from "react-native";

import { env } from "../../config/env";
import { configureObservability, type ObservabilityAdapter } from "./index";

/**
 * Zero-dependency observability adapter. Wires configureObservability() so
 * captured errors are no longer silently dropped (see
 * src/components/system/AppErrorBoundary.tsx and the auth-refresh failure
 * path in apiClient.ts). It logs locally always, and best-effort forwards to
 * env.ERROR_REPORTING_URL in production when that's configured -- point it
 * at a Sentry ingest URL or your own collector; nothing here assumes a
 * specific provider, so swapping in a real Sentry SDK adapter later only
 * means replacing this file, not any call site.
 */
export const buildObservabilityAdapter = (
  reportingUrl: string = env.ERROR_REPORTING_URL,
): ObservabilityAdapter => {
  const post = (payload: Record<string, unknown>) => {
    if (!reportingUrl) return;
    void fetch(reportingUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        platform: Platform.OS,
        appVersion: env.APP_VERSION,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => undefined);
  };

  return {
    captureError: ({ name, error, attributes }) => {
      if (__DEV__) {
        console.error(`[observability] ${name}`, error, attributes);
      }
      post({ type: "error", name, message: error?.message, attributes });
    },
    trackEvent: ({ name, attributes }) => {
      if (__DEV__) {
        console.log(`[observability] ${name}`, attributes);
      }
      post({ type: "event", name, attributes });
    },
  };
};

export const setupObservability = (): void => {
  configureObservability(buildObservabilityAdapter());
};
