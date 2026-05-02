import "react-native-gesture-handler";

import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { useAppBootstrap } from "./src/hooks/useAppBootstrap";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { queryClient } from "./src/services/queryClient";
import { theme } from "./src/theme";

const AppContent = () => {
  const bootstrap = useAppBootstrap();

  return (
    <>
      <StatusBar style="dark" backgroundColor={theme.colors.surface.background} />
      <RootNavigator {...bootstrap} />
    </>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AppContent />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
