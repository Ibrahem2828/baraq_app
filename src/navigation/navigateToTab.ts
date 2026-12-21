import { StackActions, type NavigationProp, type ParamListBase } from "@react-navigation/native";

import type { AppTabParamList } from "./types";

export type TabRouteName = keyof AppTabParamList;

/** Anything that can dispatch an action: a stack or a tab screen's `navigation` object. */
type CanDispatch = Pick<NavigationProp<ParamListBase>, "dispatch">;

/**
 * Go to a main tab (MOB-P01-005).
 *
 * The five tab destinations exist once, inside `MainTabs`. Navigating to them by name used to push a
 * second copy of the screen on the stack, without the tab bar. This pops back to the existing
 * `MainTabs` route and selects the tab, so the stack never holds two copies. If `MainTabs` is not on
 * the stack yet (for example while profile setup is the first screen), it is opened instead.
 * A tab screen's `navigation` works too: the action bubbles up to the stack.
 */
export const navigateToTab = (navigation: CanDispatch, tab: TabRouteName): void => {
  navigation.dispatch(StackActions.popTo("MainTabs", { screen: tab }));
};
