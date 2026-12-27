import { StackActions } from "@react-navigation/native";

import { isRouteAvailable, type AppRouteName } from "./routeRegistry";
import type { AppStackParamList } from "./types";

/**
 * Anything that can navigate: a native stack navigation prop, a plain NavigationProp, or a test
 * double. `replace` and `dispatch` are optional so each caller only needs the method it uses.
 */
export type Navigable = {
  navigate(...args: never[]): void;
  replace?(...args: never[]): void;
  dispatch?(...args: never[]): void;
};

/** Params tuple for a route: required when the route has params, optional when it accepts none. */
type RouteParamsArgs<Route extends AppRouteName> = undefined extends AppStackParamList[Route]
  ? [params?: AppStackParamList[Route]]
  : [params: AppStackParamList[Route]];

type ImperativeNavigation = {
  navigate: (name: string, params?: unknown) => void;
  replace?: (name: string, params?: unknown) => void;
  dispatch?: (action: unknown) => void;
};

/**
 * Navigate to a stack route only when it is available in this build.
 *
 * Returns true when the navigation was dispatched. A route whose gate is closed (or that is blocked)
 * is a no-op, so a stale button, shortcut or job result can never push a screen that AppNavigator did
 * not register. This is the typed counterpart of `navigateToTab`, which owns the main tabs.
 */
export const navigateTo = <Route extends AppRouteName>(
  navigation: Navigable,
  route: Route,
  ...args: RouteParamsArgs<Route>
): boolean => {
  if (!isRouteAvailable(route)) return false;
  const target = navigation as unknown as ImperativeNavigation;
  const params = args[0];
  if (params === undefined) target.navigate(route);
  else target.navigate(route, params);
  return true;
};

/**
 * Replace the current stack entry with an available route (for example a job form handing over to
 * its progress screen). Uses `navigation.replace` on a native stack and falls back to a dispatched
 * `StackActions.replace` for generic navigation props such as the AI job router's. Gated-off routes
 * are a no-op and return false.
 */
export const replaceTo = <Route extends AppRouteName>(
  navigation: Navigable,
  route: Route,
  ...args: RouteParamsArgs<Route>
): boolean => {
  if (!isRouteAvailable(route)) return false;
  const target = navigation as unknown as ImperativeNavigation;
  const params = args[0];
  if (typeof target.replace === "function") {
    if (params === undefined) target.replace(route);
    else target.replace(route, params);
    return true;
  }
  const action = params === undefined ? StackActions.replace(route) : StackActions.replace(route, params);
  target.dispatch?.(action);
  return true;
};
