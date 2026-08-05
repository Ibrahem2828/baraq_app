import React from "react";
import { NavigationContainer, type LinkingOptions } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { OnboardingScreen } from "../features/onboarding/screens/OnboardingScreen";
import { BootstrapErrorScreen } from "../features/splash/screens/BootstrapErrorScreen";
import { SplashScreen } from "../features/splash/screens/SplashScreen";
import { useAppTheme } from "../hooks/useAppTheme";
import type { BootstrapStatus } from "../hooks/useAppBootstrap";
import { AppNavigator } from "./AppNavigator";
import { AuthNavigator } from "./AuthNavigator";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const trimLinkParameter = (value: string): string => value.trim().slice(0, 256);

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["baraq://"],
  config: {
    screens: {
      Auth: {
        screens: {
          ResetPassword: {
            path: "reset-password",
            parse: {
              uid: trimLinkParameter,
              token: trimLinkParameter,
            },
          },
        },
      },
    },
  },
  filter: (url) => url.startsWith("baraq://reset-password"),
};

type RootNavigatorProps = {
  status: BootstrapStatus;
  error: { message: string } | null;
  hasSeenOnboarding: boolean;
  markOnboardingSeen: () => void;
  retryBootstrap: () => void;
};

const initialAppRoute = (status: BootstrapStatus) =>
  status === "needs_profile_setup"
    ? ("ProfileSetup" as const)
    : status === "needs_subject_selection"
      ? ("SubjectsSelection" as const)
      : ("MainTabs" as const);

export const RootNavigator = ({
  error,
  hasSeenOnboarding,
  markOnboardingSeen,
  retryBootstrap,
  status,
}: RootNavigatorProps) => {
  const { navigationTheme } = useAppTheme();

  return (
    <NavigationContainer linking={linking} theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ animation: "fade", headerShown: false }}>
        {status === "loading" ? (
          <Stack.Screen component={SplashScreen} name="Splash" />
        ) : status === "error" ? (
          <Stack.Screen name="Splash">
            {() => (
              <BootstrapErrorScreen
                message={error?.message ?? "تعذر بدء التطبيق."}
                onRetry={retryBootstrap}
              />
            )}
          </Stack.Screen>
        ) : !hasSeenOnboarding ? (
          <Stack.Screen name="Onboarding">
            {() => <OnboardingScreen onComplete={markOnboardingSeen} />}
          </Stack.Screen>
        ) : status === "unauthenticated" ? (
          <Stack.Screen component={AuthNavigator} name="Auth" />
        ) : (
          <Stack.Screen name="App">
            {() => <AppNavigator initialRouteName={initialAppRoute(status)} key={status} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};