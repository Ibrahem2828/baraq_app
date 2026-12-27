import { APP_ENV } from "./env";

const enabled = (value: string | undefined): boolean => value?.trim().toLowerCase() === "true";

export type FeatureFlagKey =
  | "editStudyPlan"
  | "openSourceFile"
  | "kholasa"
  | "sada"
  | "fahes"
  | "rasheed"
  | "monitoring";

/** Student-facing Stitch roster. Backend capabilities still govern each action. */
export const MOBILE_V1_CHARACTER_KEYS = ["kholasa", "fahes", "khota", "sada", "rasheed"] as const;
export type MobileCharacterKey = "rasheed" | "fahes" | "khota" | "kholasa" | "sada";

export const isCharacterAvailable = (key: MobileCharacterKey): boolean =>
  (MOBILE_V1_CHARACTER_KEYS as readonly string[]).includes(key);

const previewOnly = APP_ENV !== "production";

export const featureFlags: Readonly<Record<FeatureFlagKey, boolean>> = {
  editStudyPlan: previewOnly && enabled(process.env.EXPO_PUBLIC_FEATURE_EDIT_STUDY_PLAN),
  openSourceFile: enabled(process.env.EXPO_PUBLIC_FEATURE_OPEN_SOURCE_FILE),
  kholasa: isCharacterAvailable("kholasa"),
  sada: isCharacterAvailable("sada"),
  fahes: isCharacterAvailable("fahes"),
  rasheed: isCharacterAvailable("rasheed"),
  monitoring: enabled(process.env.EXPO_PUBLIC_MONITORING_ENABLED),
} as const;

export const isFeatureEnabled = (key: FeatureFlagKey): boolean => featureFlags[key];
