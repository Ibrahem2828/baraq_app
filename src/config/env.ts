const DEFAULT_API_BASE_URL = "http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io";

const trimTrailingSlashes = (value: string): string => value.replace(/\/+$/, "");

export const env = {
  API_BASE_URL: trimTrailingSlashes(process.env.EXPO_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL),
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME ?? "Baraq",
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION ?? "1.0.0",
} as const;

// Use localhost only for local development builds. APK preview builds must use a device-reachable backend URL.
