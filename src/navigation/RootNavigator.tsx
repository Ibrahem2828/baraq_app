import React from "react";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { OnboardingScreen } from "../features/onboarding/screens/OnboardingScreen";
import { ProfileSetupScreen } from "../features/profile/screens/ProfileSetupScreen";
import { SplashScreen } from "../features/splash/screens/SplashScreen";
import { SubjectsSelectionScreen } from "../features/subjects/screens/SubjectsSelectionScreen";
import { theme } from "../theme";
import { AppNavigator } from "./AppNavigator";
import { AuthNavigator } from "./AuthNavigator";
import { RootStackParamList } from "./types";

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.brand.primary,
    background: theme.colors.surface.background,
    card: theme.colors.surface.card,
    text: theme.colors.text.primary,
    border: theme.colors.surface.border,
    notification: theme.colors.brand.red,
  },
};

const Stack = createNativeStackNavigator<RootStackParamList>();

type RootNavigatorProps = {
  isReady: boolean;
  hasSeenOnboarding: boolean;
  isAuthenticated: boolean;
  needsProfileSetup: boolean;
  needsSubjectsSelection: boolean;
  markOnboardingSeen: () => void;
};

export const RootNavigator = ({
  hasSeenOnboarding,
  isAuthenticated,
  isReady,
  markOnboardingSeen,
  needsProfileSetup,
  needsSubjectsSelection,
}: RootNavigatorProps) => {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          animation: "fade",
          headerShown: false,
        }}
      >
        {!isReady ? (
          <Stack.Screen component={SplashScreen} name="Splash" />
        ) : !hasSeenOnboarding ? (
          <Stack.Screen name="Onboarding">
            {() => <OnboardingScreen onComplete={markOnboardingSeen} />}
          </Stack.Screen>
        ) : !isAuthenticated ? (
          <Stack.Screen component={AuthNavigator} name="Auth" />
        ) : needsProfileSetup ? (
          <Stack.Screen component={ProfileSetupScreen} name="ProfileSetup" />
        ) : needsSubjectsSelection ? (
          <Stack.Screen component={SubjectsSelectionScreen} name="SubjectsSelection" />
        ) : (
          <Stack.Screen component={AppNavigator} name="App" />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
