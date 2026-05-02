export const env = {
  API_BASE_URL:
    process.env.EXPO_PUBLIC_API_BASE_URL ??
    "http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io",
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME ?? "Baraq",
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION ?? "1.0.0",
} as const;
