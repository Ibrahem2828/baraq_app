import {
  APP_ROUTE_NAMES,
  APP_ROUTE_REGISTRY,
  getRegisteredRouteNames,
  isRouteAvailable,
  isRouteBlocked,
  isRouteGated,
  isRouteRegistered,
  routeGate,
  usesFallbackScreen,
  type RouteGateFlags,
} from "../routeRegistry";

/**
 * Every route declared in AppStackParamList. Kept as a literal list so adding a route to the types
 * without giving it a gate in the registry (or removing one) fails this test as well as `tsc`.
 */
const DECLARED_ROUTES = [
  "MainTabs",
  "OnboardingPreview",
  "FirstLecture",
  "Rasheed",
  "Fahes",
  "Khota",
  "Kholasa",
  "Sada",
  "Sources",
  "SourceUpload",
  "SourceDetails",
  "SourceUse",
  "CollectionCreate",
  "CollectionDetails",
  "CollectionEdit",
  "CollectionUse",
  "Projects",
  "ProjectCreate",
  "ProjectDetails",
  "ProjectEdit",
  "AIJobProgress",
  "AITaskForm",
  "ProfileSetup",
  "SubjectsSelection",
  "TodayTasks",
  "WeekPlan",
  "StudyPlans",
  "StudyPlanCreate",
  "StudyPlanDetails",
  "StudyTaskDetails",
  "QuizList",
  "QuizCreate",
  "QuizDetails",
  "QuizSolve",
  "QuizResult",
  "Recommendations",
  "RecommendationDetails",
  "Summaries",
  "SummaryDetails",
  "Transcriptions",
  "TranscriptionDetails",
  "Exams",
  "StudyReference",
  "MistakesNotebook",
  "MistakeCreate",
  "ReviewToday",
  "Subscription",
  "Notifications",
  "SupportTickets",
  "SupportTicketCreate",
  "SupportTicketDetails",
  "ChangePassword",
  "Profile",
  "EditProfile",
  "JoinOrganization",
  "About",
  "PrivacyPolicy",
  "Terms",
] as const;

const ALL_FLAGS_OFF: RouteGateFlags = {
  firstLecture: false,
  organizations: false,
  rasheed: false,
  fahes: false,
  kholasa: false,
  sada: false,
};
const ALL_FLAGS_ON: RouteGateFlags = {
  firstLecture: true,
  organizations: true,
  rasheed: true,
  fahes: true,
  kholasa: true,
  sada: true,
};
/** What the V1 student build turns on: Khulasa only. */
const V1_FLAGS: RouteGateFlags = { ...ALL_FLAGS_OFF, kholasa: true };
const FLAG_COMBINATIONS: [string, RouteGateFlags][] = [
  ["all off", ALL_FLAGS_OFF],
  ["V1 defaults", V1_FLAGS],
  ["all on", ALL_FLAGS_ON],
];

const ALWAYS_ON_ROUTES = DECLARED_ROUTES.filter((route) => routeGate(route) === "always");
const GATED_ROUTES = DECLARED_ROUTES.filter((route) => routeGate(route) !== "always");

describe("route registry", () => {
  it("declares a gate for exactly the routes in AppStackParamList", () => {
    expect([...APP_ROUTE_NAMES].sort()).toEqual([...DECLARED_ROUTES].sort());
    expect(Object.keys(APP_ROUTE_REGISTRY).sort()).toEqual([...DECLARED_ROUTES].sort());
  });

  it("uses only the known gates", () => {
    const allowed = ["always", "firstLecture", "organizations", "rasheed", "fahes", "kholasa", "sada"];
    for (const route of DECLARED_ROUTES) {
      expect({ route, allowed: allowed.includes(routeGate(route)) }).toEqual({ route, allowed: true });
    }
  });

  it("has no route that is neither registered nor explicitly gated/blocked", () => {
    for (const [label, flags] of FLAG_COMBINATIONS) {
      for (const route of DECLARED_ROUTES) {
        const accountedFor = isRouteRegistered(route, flags) || isRouteGated(route) || isRouteBlocked(route);
        expect({ flags: label, route, accountedFor }).toEqual({ flags: label, route, accountedFor: true });
      }
    }
  });

  it("includes the expected always-on and gated route groups", () => {
    expect(ALWAYS_ON_ROUTES).toContain("MainTabs");
    expect(ALWAYS_ON_ROUTES).toContain("Exams");
    expect(ALWAYS_ON_ROUTES).toContain("StudyReference");
    expect(ALWAYS_ON_ROUTES).toContain("MistakesNotebook");
    expect(ALWAYS_ON_ROUTES).toContain("ReviewToday");
    expect(ALWAYS_ON_ROUTES).toContain("MistakeCreate");
    expect([...GATED_ROUTES].sort()).toEqual(
      [
        "Fahes",
        "FirstLecture",
        "JoinOrganization",
        "Kholasa",
        "QuizCreate",
        "QuizDetails",
        "QuizList",
        "QuizResult",
        "QuizSolve",
        "Rasheed",
        "RecommendationDetails",
        "Recommendations",
        "Sada",
        "Summaries",
        "SummaryDetails",
        "TranscriptionDetails",
        "Transcriptions",
      ].sort(),
    );
  });

  it.each(FLAG_COMBINATIONS)("registers every always-on route with %s flags", (_label, flags) => {
    for (const route of ALWAYS_ON_ROUTES) {
      expect({ route, registered: isRouteRegistered(route, flags) }).toEqual({ route, registered: true });
      expect({ route, available: isRouteAvailable(route, flags) }).toEqual({ route, available: true });
      expect({ route, fallback: usesFallbackScreen(route, flags) }).toEqual({ route, fallback: false });
    }
  });

  it.each(GATED_ROUTES)("registers gated %s only when its gate is open, or as its declared placeholder", (route) => {
    const definition = APP_ROUTE_REGISTRY[route];
    const gate = definition.gate as Exclude<typeof definition.gate, "always">;
    const closed: RouteGateFlags = { ...ALL_FLAGS_ON, [gate]: false };
    const open: RouteGateFlags = { ...ALL_FLAGS_OFF, [gate]: true };
    const hasFallback = definition.fallback !== undefined;

    // Gate closed: no real screen; only a declared placeholder is mounted, and it is never reachable.
    expect({ route, registered: isRouteRegistered(route, closed) }).toEqual({ route, registered: hasFallback });
    expect({ route, available: isRouteAvailable(route, closed) }).toEqual({ route, available: false });
    expect({ route, fallback: usesFallbackScreen(route, closed) }).toEqual({ route, fallback: hasFallback });

    // Gate open (and every other gate closed): the route is mounted and reachable.
    expect({ route, registered: isRouteRegistered(route, open) }).toEqual({ route, registered: true });
    expect({ route, available: isRouteAvailable(route, open) }).toEqual({ route, available: true });
    expect({ route, fallback: usesFallbackScreen(route, open) }).toEqual({ route, fallback: false });
  });

  it("mounts only always-on routes, Khulasa routes and the Rasheed/Fahes placeholders in the V1 build", () => {
    const registered = getRegisteredRouteNames(V1_FLAGS);
    const kholasaRoutes = GATED_ROUTES.filter((route) => routeGate(route) === "kholasa");
    const expected = [...ALWAYS_ON_ROUTES, ...kholasaRoutes, "Rasheed", "Fahes"];

    expect([...registered].sort()).toEqual([...expected].sort());
    for (const off of [
      "QuizList",
      "QuizCreate",
      "QuizDetails",
      "QuizSolve",
      "QuizResult",
      "Recommendations",
      "RecommendationDetails",
      "Sada",
      "Transcriptions",
      "TranscriptionDetails",
      "JoinOrganization",
      "FirstLecture",
    ]) {
      expect({ route: off, registered: registered.includes(off as never) }).toEqual({ route: off, registered: false });
    }
  });

  it("mounts every declared route when all flags are on", () => {
    expect([...getRegisteredRouteNames(ALL_FLAGS_ON)].sort()).toEqual([...DECLARED_ROUTES].sort());
  });

  it("treats an explicitly blocked route as neither registered nor available, even with its gate open", () => {
    const registry = APP_ROUTE_REGISTRY as Record<string, { gate: string; blocked?: boolean }>;
    const original = registry.Terms;
    registry.Terms = { gate: "always", blocked: true };
    try {
      expect(isRouteBlocked("Terms")).toBe(true);
      expect(isRouteRegistered("Terms", ALL_FLAGS_ON)).toBe(false);
      expect(isRouteAvailable("Terms", ALL_FLAGS_ON)).toBe(false);
      expect(usesFallbackScreen("Terms", ALL_FLAGS_ON)).toBe(false);
    } finally {
      registry.Terms = original;
    }
    expect(isRouteRegistered("Terms", ALL_FLAGS_OFF)).toBe(true);
  });
});
