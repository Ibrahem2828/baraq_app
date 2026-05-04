import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAppTheme } from "../hooks/useAppTheme";
import { OnboardingScreen } from "../features/onboarding/screens/OnboardingScreen";
import { SplashScreen } from "../features/splash/screens/SplashScreen";
import { AppNavigator } from "./AppNavigator";
import { AuthNavigator } from "./AuthNavigator";
import { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

type RootNavigatorProps = {
  isReady: boolean;
  hasSeenOnboarding: boolean;
  isAuthenticated: boolean;
  showProfileSetupPrompt: boolean;
  showSubjectsPrompt: boolean;
  markOnboardingSeen: () => void;
};

export const RootNavigator = ({
  hasSeenOnboarding,
  isAuthenticated,
  isReady,
  markOnboardingSeen,
  showProfileSetupPrompt: _showProfileSetupPrompt,
  showSubjectsPrompt: _showSubjectsPrompt,
}: RootNavigatorProps) => {
  const { navigationTheme } = useAppTheme();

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
        ) : (
          <Stack.Screen component={AppNavigator} name="App" />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
