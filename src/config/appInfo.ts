import appConfig from "../../app.json";

/** Version shown in the app. It is the same value the Android build is stamped with. */
export const appVersion: string = appConfig.expo.version;
export const appBuildNumber: number | null = appConfig.expo.android?.versionCode ?? null;

export const formatAppVersion = (version: string, build: number | null) =>
  build === null ? `الإصدار ${version}` : `الإصدار ${version} (${build})`;
