import { featureFlags, isCharacterAvailable } from "../config/featureFlags";
import type { AppStackParamList } from "./types";

export type AppRouteName = keyof AppStackParamList;

/**
 * Availability gate of a stack route. "always" routes are registered in every build; every other
 * gate names the feature flag (character or feature) that must be on for the route to exist.
 */
export type RouteGate = "always" | "firstLecture" | "organizations" | "rasheed" | "fahes" | "kholasa" | "sada";

export type GatedRouteGate = Exclude<RouteGate, "always">;

/** The subset of feature flags that gate routes; injectable so tests can exercise every combination. */
export type RouteGateFlags = Readonly<Partial<Record<GatedRouteGate, boolean>>>;

export type RouteDefinition = {
  gate: RouteGate;
  /**
   * Mounted under the same route name while the gate is closed, so a legacy target (for example a
   * notification or a stale shortcut) resolves to an explanation instead of a missing screen.
   */
  fallback?: "unavailableAssistant";
  /** Explicitly blocked routes are never registered and never navigable, even when their gate is open. */
  blocked?: boolean;
};

/**
 * Single source of truth for every route declared in AppStackParamList.
 *
 * Typed as a full Record so adding a route to AppStackParamList without declaring its gate here is a
 * compile error. AppNavigator registers screens from this registry and guarded navigation helpers
 * refuse to navigate to a route whose gate is closed, so a caller can never type-check its way onto
 * a screen that is not mounted in this build.
 */
export const APP_ROUTE_REGISTRY: Readonly<Record<AppRouteName, RouteDefinition>> = {
  MainTabs: { gate: "always" },
  OnboardingPreview: { gate: "always" },
  FirstLecture: { gate: "firstLecture" },
  Rasheed: { gate: "rasheed", fallback: "unavailableAssistant" },
  Fahes: { gate: "fahes", fallback: "unavailableAssistant" },
  Khota: { gate: "always" },
  Kholasa: { gate: "kholasa" },
  Sada: { gate: "sada" },
  Sources: { gate: "always" },
  SourceUpload: { gate: "always" },
  SourceDetails: { gate: "always" },
  SourceUse: { gate: "always" },
  CollectionCreate: { gate: "always" },
  CollectionDetails: { gate: "always" },
  CollectionEdit: { gate: "always" },
  CollectionUse: { gate: "always" },
  Projects: { gate: "always" },
  ProjectCreate: { gate: "always" },
  ProjectDetails: { gate: "always" },
  ProjectEdit: { gate: "always" },
  AIJobProgress: { gate: "always" },
  AITaskForm: { gate: "always" },
  ProfileSetup: { gate: "always" },
  SubjectsSelection: { gate: "always" },
  TodayTasks: { gate: "always" },
  WeekPlan: { gate: "always" },
  StudyPlans: { gate: "always" },
  StudyPlanCreate: { gate: "always" },
  StudyPlanDetails: { gate: "always" },
  StudyTaskDetails: { gate: "always" },
  QuizList: { gate: "fahes" },
  QuizCreate: { gate: "fahes" },
  QuizDetails: { gate: "fahes" },
  QuizSolve: { gate: "fahes" },
  QuizResult: { gate: "fahes" },
  Recommendations: { gate: "rasheed" },
  RecommendationDetails: { gate: "rasheed" },
  Summaries: { gate: "kholasa" },
  SummaryDetails: { gate: "kholasa" },
  Transcriptions: { gate: "sada" },
  TranscriptionDetails: { gate: "sada" },
  Exams: { gate: "always" },
  StudyReference: { gate: "always" },
  MistakesNotebook: { gate: "always" },
  MistakeCreate: { gate: "always" },
  ReviewToday: { gate: "always" },
  Subscription: { gate: "always" },
  Notifications: { gate: "always" },
  SupportTickets: { gate: "always" },
  SupportTicketCreate: { gate: "always" },
  SupportTicketDetails: { gate: "always" },
  ChangePassword: { gate: "always" },
  Profile: { gate: "always" },
  EditProfile: { gate: "always" },
  JoinOrganization: { gate: "organizations" },
  About: { gate: "always" },
  PrivacyPolicy: { gate: "always" },
  Terms: { gate: "always" },
};

/** Every route declared in AppStackParamList, in registry order. */
export const APP_ROUTE_NAMES = Object.keys(APP_ROUTE_REGISTRY) as AppRouteName[];

const isCharacterGate = (gate: GatedRouteGate): gate is "rasheed" | "fahes" | "kholasa" | "sada" =>
  gate === "rasheed" || gate === "fahes" || gate === "kholasa" || gate === "sada";

const readGateFlag = (gate: GatedRouteGate, flags?: RouteGateFlags): boolean => {
  const explicit = flags?.[gate];
  if (typeof explicit === "boolean") return explicit;
  // `featureFlags` may be partially mocked in unit tests; fall back to the live reader when absent.
  const flag = (featureFlags as Partial<Record<GatedRouteGate, boolean>> | undefined)?.[gate];
  if (typeof flag === "boolean") return flag;
  return isCharacterGate(gate) && typeof isCharacterAvailable === "function"
    ? isCharacterAvailable(gate)
    : false;
};

export const isRouteGateOpen = (gate: RouteGate, flags?: RouteGateFlags): boolean =>
  gate === "always" ? true : readGateFlag(gate, flags);

export const routeGate = (route: AppRouteName): RouteGate => APP_ROUTE_REGISTRY[route].gate;

export const isRouteGated = (route: AppRouteName): boolean => routeGate(route) !== "always";

export const isRouteBlocked = (route: AppRouteName): boolean => APP_ROUTE_REGISTRY[route].blocked === true;

/** True when the route's own screen may be navigated to in this build. */
export const isRouteAvailable = (route: AppRouteName, flags?: RouteGateFlags): boolean => {
  const definition = APP_ROUTE_REGISTRY[route];
  return !definition.blocked && isRouteGateOpen(definition.gate, flags);
};

/** True when AppNavigator mounts a <Stack.Screen> for the route (its real screen or its fallback placeholder). */
export const isRouteRegistered = (route: AppRouteName, flags?: RouteGateFlags): boolean => {
  const definition = APP_ROUTE_REGISTRY[route];
  if (definition.blocked) return false;
  return isRouteGateOpen(definition.gate, flags) || definition.fallback !== undefined;
};

/** True when the route is mounted with its placeholder because its gate is closed. */
export const usesFallbackScreen = (route: AppRouteName, flags?: RouteGateFlags): boolean => {
  const definition = APP_ROUTE_REGISTRY[route];
  return (
    !definition.blocked &&
    definition.fallback !== undefined &&
    !isRouteGateOpen(definition.gate, flags)
  );
};

/** Route names AppNavigator registers for the given flags, in registry order. */
export const getRegisteredRouteNames = (flags?: RouteGateFlags): AppRouteName[] =>
  APP_ROUTE_NAMES.filter((route) => isRouteRegistered(route, flags));
