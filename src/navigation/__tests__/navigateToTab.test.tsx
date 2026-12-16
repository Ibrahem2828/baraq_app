import React from "react";
import { Text } from "react-native";
import { act, render } from "@testing-library/react-native";
import {
  NavigationContainer,
  createNavigationContainerRef,
  useNavigation,
  type NavigationState,
  type PartialState,
} from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { navigateToTab } from "../navigateToTab";

type TabParams = { Home: undefined; Plans: undefined; Quizzes: undefined; Library: undefined; Account: undefined };
type Stack = { MainTabs: undefined; SourceDetails: undefined; Detail2: undefined };

const Tab = createBottomTabNavigator<TabParams>();
const Native = createNativeStackNavigator<Stack>();
const ref = createNavigationContainerRef<Stack>();

const Blank = ({ label }: { label: string }) => <Text>{label}</Text>;
const MainTabs = () => (
  <Tab.Navigator backBehavior="initialRoute" screenOptions={{ headerShown: false }}>
    <Tab.Screen name="Home">{() => <Blank label="home" />}</Tab.Screen>
    <Tab.Screen name="Plans">{() => <Blank label="plans" />}</Tab.Screen>
    <Tab.Screen name="Quizzes">{() => <Blank label="quizzes" />}</Tab.Screen>
    <Tab.Screen name="Library">{() => <Blank label="library" />}</Tab.Screen>
    <Tab.Screen name="Account">{() => <Blank label="account" />}</Tab.Screen>
  </Tab.Navigator>
);

let lastTabNavigation: ReturnType<typeof useNavigation> | null = null;
const TabScreenProbe = () => {
  lastTabNavigation = useNavigation();
  return <Text>probe</Text>;
};

const renderTree = (initialRouteName: keyof Stack = "MainTabs", probeInTab = false) =>
  render(
    <NavigationContainer ref={ref}>
      <Native.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
        <Native.Screen component={probeInTab ? TabsWithProbe : MainTabs} name="MainTabs" />
        <Native.Screen name="SourceDetails">{() => <Blank label="details" />}</Native.Screen>
        <Native.Screen name="Detail2">{() => <Blank label="details2" />}</Native.Screen>
      </Native.Navigator>
    </NavigationContainer>,
  );

const TabsWithProbe = () => (
  <Tab.Navigator screenOptions={{ headerShown: false }}>
    <Tab.Screen component={TabScreenProbe} name="Home" />
    <Tab.Screen name="Library">{() => <Blank label="library" />}</Tab.Screen>
  </Tab.Navigator>
);

const rootState = () => ref.getRootState() as NavigationState;
const nestedTab = (state: NavigationState | PartialState<NavigationState>): string | undefined => {
  const main = state.routes.find((route) => route.name === "MainTabs");
  const tabs = main?.state;
  return tabs ? (tabs.routes[tabs.index ?? 0] as { name: string }).name : undefined;
};

describe("navigateToTab", () => {
  it("pops a detail screen off the stack and selects the tab, leaving one MainTabs and no duplicate", () => {
    renderTree();
    act(() => ref.navigate("SourceDetails"));
    expect(rootState().routes.map((route) => route.name)).toEqual(["MainTabs", "SourceDetails"]);

    act(() => navigateToTab(ref as never, "Library"));

    const state = rootState();
    expect(state.routes.map((route) => route.name)).toEqual(["MainTabs"]);
    expect(nestedTab(state)).toBe("Library");
  });

  it("selects the same tab again after another detail screen was opened", () => {
    renderTree();
    act(() => navigateToTab(ref as never, "Quizzes"));
    act(() => ref.navigate("SourceDetails"));
    act(() => navigateToTab(ref as never, "Quizzes"));

    const state = rootState();
    expect(state.routes.map((route) => route.name)).toEqual(["MainTabs"]);
    expect(nestedTab(state)).toBe("Quizzes");
  });

  it("works from a tab screen, where the action has to bubble up to the stack", () => {
    renderTree("MainTabs", true);
    act(() => ref.navigate("SourceDetails"));
    act(() => navigateToTab(lastTabNavigation as never, "Library"));

    expect(rootState().routes.map((route) => route.name)).toEqual(["MainTabs"]);
    expect(nestedTab(rootState())).toBe("Library");
  });

  it("opens MainTabs when it is not on the stack yet (profile setup as the first screen)", () => {
    renderTree("SourceDetails");
    expect(rootState().routes.map((route) => route.name)).toEqual(["SourceDetails"]);

    act(() => navigateToTab(ref as never, "Home"));

    expect(rootState().routes.map((route) => route.name)).toContain("MainTabs");
  });
});

describe("tab Back behaviour", () => {
  it("goes back to Home from another tab, then has nothing left to go back to", () => {
    renderTree();
    act(() => ref.navigate("MainTabs", { screen: "Library" } as never));
    expect(nestedTab(rootState())).toBe("Library");

    act(() => ref.goBack());
    expect(nestedTab(rootState())).toBe("Home");
    expect(ref.canGoBack()).toBe(false);
  });
});
