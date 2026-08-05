export type ObservabilityValue = boolean | number | string | null | undefined;
export type ObservabilityAttributes = Record<string, ObservabilityValue>;

export type ObservabilityEvent = {
  name: string;
  attributes?: ObservabilityAttributes;
};

export type ObservabilityError = {
  name: string;
  error?: Error;
  attributes?: ObservabilityAttributes;
};

export interface ObservabilityAdapter {
  captureError(event: ObservabilityError): void;
  trackEvent(event: ObservabilityEvent): void;
}

const sensitiveKey = /(access|refresh|token|password|secret|authorization|email|phone|content|transcript|summary|source)/i;
const maxValueLength = 120;

const sanitizeAttributes = (attributes: ObservabilityAttributes | undefined): ObservabilityAttributes | undefined => {
  if (!attributes) return undefined;

  const safeEntries = Object.entries(attributes)
    .filter(([key]) => !sensitiveKey.test(key))
    .map(([key, value]) => [
      key,
      typeof value === "string" ? value.slice(0, maxValueLength) : value,
    ] as const);

  return Object.fromEntries(safeEntries);
};

let adapter: ObservabilityAdapter | null = null;
let analyticsConsent = false;

export const configureObservability = (nextAdapter: ObservabilityAdapter | null): void => {
  adapter = nextAdapter;
};

export const reportError = (event: ObservabilityError): void => {
  const safeError = event.error ? new Error(event.error.name || "Error") : undefined;
  adapter?.captureError({
    name: event.name,
    error: safeError,
    attributes: sanitizeAttributes(event.attributes),
  });
};

export const setAnalyticsConsent = (granted: boolean): void => {
  analyticsConsent = granted;
};

export const trackEvent = (event: ObservabilityEvent): void => {
  if (!analyticsConsent) return;
  adapter?.trackEvent({
    name: event.name,
    attributes: sanitizeAttributes(event.attributes),
  });
};
