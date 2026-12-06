import { GestureHandlerRootView } from "react-native-gesture-handler";

import React from "react";
import { I18nManager, View } from "react-native";
import * as Updates from "expo-updates";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { OfflineBanner } from "./src/components/ui";
import { AppErrorBoundary } from "./src/components/system/AppErrorBoundary";
import { useAppBootstrap } from "./src/hooks/useAppBootstrap";
import { useAppTheme } from "./src/hooks/useAppTheme";
import { AIJobsLifecycle } from "./src/features/aiJobs";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { queryClient } from "./src/services/queryClient";
import { setupObservability } from "./src/services/observability/setup";

// The entire UI is Arabic-only content, so layout direction must not depend
// on the device's OS language (a phone set to English would otherwise render
// Arabic text in a left-to-right layout). forceRTL only takes effect after a
// reload -- isRTL is already true on the next launch, so this can never loop.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
  if (!__DEV__) {
    void Updates.reloadAsync().catch(() => undefined);
  }
}

setupObservability();

const AppContent = () => {
  const bootstrap = useAppBootstrap();
  const { colors, isLight } = useAppTheme();

  return (
    <>
      <StatusBar style={isLight ? "dark" : "light"} backgroundColor={colors.surface.background} />
      <View style={{ flex: 1 }}>
        <OfflineBanner />
        <RootNavigator {...bootstrap} />
      </View>
      <AIJobsLifecycle />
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
