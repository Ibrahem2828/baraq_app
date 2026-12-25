import React from "react";
import { render } from "@testing-library/react-native";

import { AppNavigator } from "../AppNavigator";
import {
  APP_ROUTE_NAMES,
  getRegisteredRouteNames,
  isRouteRegistered,
  routeGate,
} from "../routeRegistry";

type CapturedScreen = { name: string; component: unknown; options?: { title?: string } };

const mockRegisteredScreens: CapturedScreen[] = [];
const mockFlags = {
  firstLecture: false,
  organizations: false,
  rasheed: false,
  fahes: false,
  kholasa: true,
  sada: false,
};
const mockBaseFlags = { ...mockFlags };

jest.mock("@react-navigation/native-stack", () => ({
  createNativeStackNavigator: () => ({
    Navigator: ({ children }: { children: React.ReactNode }) => children,
    Screen: (props: CapturedScreen) => {
      mockRegisteredScreens.push(props);
      return null;
    },
  }),
}));
// The real gate values are read from this mutable object, so each test can choose a build shape.
// A getter keeps `featureFlags` pointing at the live mock object even though the mock factory runs
// (hoisted) before this module's `const mockFlags` initializer.
jest.mock("../../config/featureFlags", () => ({
  get featureFlags() {
    return mockFlags;
  },
  isCharacterAvailable: (key: string) => key === "khota" || mockFlags[key as keyof typeof mockFlags] === true,
}));
jest.mock("../../hooks/useAppTheme", () => ({
  useAppTheme: () => ({
    colors: { surface: { card: "#fff", background: "#fff" }, text: { primary: "#000" } },
  }),
}));
jest.mock("../MainTabNavigator", () => ({ MainTabNavigator: () => null }));

const renderNavigator = () => {
  mockRegisteredScreens.length = 0;
  render(<AppNavigator />);
  return mockRegisteredScreens;
};

const componentName = (screen: CapturedScreen | undefined) =>
  (screen?.component as { name?: string } | undefined)?.name;

beforeEach(() => {
  Object.assign(mockFlags, mockBaseFlags);
});

describe("AppNavigator registration follows the route registry", () => {
  it("mounts exactly the routes the registry marks as registered in the V1 build", () => {
    const screens = renderNavigator();

    expect(screens.map((screen) => screen.name)).toEqual(getRegisteredRouteNames(mockFlags));
  });

  it("mounts every always-on route", () => {
    const names = renderNavigator().map((screen) => screen.name);
    const alwaysOn = APP_ROUTE_NAMES.filter((name) => routeGate(name) === "always");

    expect(alwaysOn.length).toBeGreaterThan(30);
    for (const name of alwaysOn) {
      expect({ name, registered: names.includes(name) }).toEqual({ name, registered: true });
    }
  });

  it("does not mount gated-off routes, so no typed caller can land on a missing screen", () => {
    const names = renderNavigator().map((screen) => screen.name);

    for (const name of [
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
    ] as const) {
      expect({ name, registered: names.includes(name) }).toEqual({ name, registered: false });
      expect(isRouteRegistered(name, mockFlags)).toBe(false);
    }
  });

  it("keeps legacy Rasheed/Fahes targets on the placeholder and mounts Khulasa routes", () => {
    const screens = renderNavigator();
    const names = screens.map((screen) => screen.name);

    expect(componentName(screens.find((screen) => screen.name === "Rasheed"))).toBe("UnavailableAssistant");
    expect(componentName(screens.find((screen) => screen.name === "Fahes"))).toBe("UnavailableAssistant");
    expect(screens.find((screen) => screen.name === "Rasheed")?.options?.title).toBe("غير متاح");
    for (const name of ["Kholasa", "Summaries", "SummaryDetails"]) {
      expect(names).toContain(name);
    }
  });

  it("mounts every declared route with its real screen when every flag is on", () => {
    Object.assign(mockFlags, {
      firstLecture: true,
      organizations: true,
      rasheed: true,
      fahes: true,
      kholasa: true,
      sada: true,
    });
    const screens = renderNavigator();

    expect(screens.map((screen) => screen.name).sort()).toEqual([...APP_ROUTE_NAMES].sort());
    expect(componentName(screens.find((screen) => screen.name === "Fahes"))).not.toBe("UnavailableAssistant");
    expect(componentName(screens.find((screen) => screen.name === "Rasheed"))).not.toBe("UnavailableAssistant");
    expect(componentName(screens.find((screen) => screen.name === "QuizDetails"))).toBe("QuizDetailsScreen");
    expect(componentName(screens.find((screen) => screen.name === "JoinOrganization"))).toBe("JoinOrganizationScreen");
  });

  it("keeps the main tabs as the first registered screen so the default initial route exists", () => {
    expect(renderNavigator()[0]?.name).toBe("MainTabs");
  });
});
