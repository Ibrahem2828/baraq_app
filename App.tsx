import { GestureHandlerRootView } from "react-native-gesture-handler";

import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { OfflineBanner } from "./src/components/ui";
import { AppErrorBoundary } from "./src/components/system/AppErrorBoundary";
import { useAppBootstrap } from "./src/hooks/useAppBootstrap";
import { AIJobsLifecycle } from "./src/features/aiJobs";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { queryClient } from "./src/services/queryClient";
import { theme } from "./src/theme";

const AppContent = () => {
  const bootstrap = useAppBootstrap();

  return (
    <>
      <StatusBar style="dark" backgroundColor={theme.colors.surface.background} />
      <RootNavigator {...bootstrap} />
      <AIJobsLifecycle />
      <OfflineBanner />
    </>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppErrorBoundary>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <AppContent />
          </QueryClientProvider>
        </SafeAreaProvider>
      </AppErrorBoundary>
    </GestureHandlerRootView>
  );
}