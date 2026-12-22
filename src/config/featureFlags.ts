import { APP_ENV } from "./env";

const enabled = (value: string | undefined): boolean => value?.trim().toLowerCase() === "true";

export type FeatureFlagKey =
  | "accountDeletion"
  | "editStudyPlan"
  | "openSourceFile"
  | "kholasa"
  | "sada"
  | "fahes"
  | "rasheed"
  | "firstLecture"
  | "organizations"
  | "monitoring";

/** Student-facing roster for Baraq V1: Khulasa (summaries) and Khuta (study planning). Backend availability is separate. */
export const MOBILE_V1_CHARACTER_KEYS = ["kholasa", "khota"] as const;
export type MobileCharacterKey = "rasheed" | "fahes" | "khota" | "kholasa" | "sada";

export const isCharacterAvailable = (key: MobileCharacterKey): boolean =>
  (MOBILE_V1_CHARACTER_KEYS as readonly string[]).includes(key);

const previewOnly = APP_ENV !== "production";

export const featureFlags: Readonly<Record<FeatureFlagKey, boolean>> = {
  accountDeletion: enabled(process.env.EXPO_PUBLIC_FEATURE_ACCOUNT_DELETION),
  editStudyPlan: previewOnly && enabled(process.env.EXPO_PUBLIC_FEATURE_EDIT_STUDY_PLAN),
  openSourceFile: enabled(process.env.EXPO_PUBLIC_FEATURE_OPEN_SOURCE_FILE),
  // V1 exposes Khulasa and Khuta. The other assistants stay hidden in the
  // student build; backend/admin capabilities remain unchanged.
  kholasa: isCharacterAvailable("kholasa"),
  sada: false,
  // Quizzes (Fahes) and recommendations (Rasheed) are later waves. Their
  // screens stay unregistered in the student build rather than merely
  // unlinked, so a deep link or a stale shortcut cannot reach them; the AI
  // service refuses their task types independently (ENABLED_CHARACTERS).
  fahes: isCharacterAvailable("fahes"),
  rasheed: isCharacterAvailable("rasheed"),
  // The guided first-lecture journey. It starts a real kholasa job and spends
  // a student's tokens, and it has not been run end to end on a device with a
  // real account yet, so it stays off in the student build until it has been.
  firstLecture: previewOnly && enabled(process.env.EXPO_PUBLIC_FEATURE_FIRST_LECTURE),
  // Joining an organization is an institutional feature, out of V1 scope.
  organizations: false,
  monitoring: enabled(process.env.EXPO_PUBLIC_MONITORING_ENABLED),
} as const;

export const isFeatureEnabled = (key: FeatureFlagKey): boolean => featureFlags[key];
