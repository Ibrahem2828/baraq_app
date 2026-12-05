import { APP_ENV } from "./env";

const enabled = (value: string | undefined): boolean => value?.trim().toLowerCase() === "true";

export type FeatureFlagKey =
  | "accountDeletion"
  | "editStudyPlan"
  | "openSourceFile"
  | "kholasa"
  | "sada"
  | "monitoring";

/** Student-facing roster for mobile V1.0.1; backend/admin availability is separate. */
export const MOBILE_V1_CHARACTER_KEYS = ["rasheed", "fahes", "khota"] as const;
export type MobileCharacterKey = "rasheed" | "fahes" | "khota" | "kholasa" | "sada";

export const isCharacterAvailable = (key: MobileCharacterKey): boolean =>
  (MOBILE_V1_CHARACTER_KEYS as readonly string[]).includes(key);

const previewOnly = APP_ENV !== "production";

export const featureFlags: Readonly<Record<FeatureFlagKey, boolean>> = {
  accountDeletion: enabled(process.env.EXPO_PUBLIC_FEATURE_ACCOUNT_DELETION),
  editStudyPlan: previewOnly && enabled(process.env.EXPO_PUBLIC_FEATURE_EDIT_STUDY_PLAN),
  openSourceFile: enabled(process.env.EXPO_PUBLIC_FEATURE_OPEN_SOURCE_FILE),
  // Deliberately hidden in every student build for V1.0.1. Backend/admin
  // capabilities remain unchanged; a later mobile release can expand scope.
  kholasa: false,
  sada: false,
  monitoring: enabled(process.env.EXPO_PUBLIC_MONITORING_ENABLED),
} as const;

export const isFeatureEnabled = (key: FeatureFlagKey): boolean => featureFlags[key];
