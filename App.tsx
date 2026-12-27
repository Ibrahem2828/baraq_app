import { GestureHandlerRootView } from "react-native-gesture-handler";

import React from "react";
import { View } from "react-native";
import { loadLanguage, useLanguage } from "./src/store/language";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { OfflineBanner } from "./src/components/ui";
import { AppErrorBoundary } from "./src/components/system/AppErrorBoundary";
import { useAppBootstrap } from "./src/hooks/useAppBootstrap";
import { useAppTheme } from "./src/hooks/useAppTheme";
import { AIJobsLifecycle } from "./src/features/aiJobs";
import { PushNotificationsLifecycle } from "./src/features/notifications/hooks/usePushDeviceRegistration";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { queryClient } from "./src/services/queryClient";
import { setupObservability } from "./src/services/observability/setup";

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
      <PushNotificationsLifecycle />
    </>
  );
};

export default function App() {
  const { language, ready } = useLanguage();
  React.useEffect(() => { void loadLanguage(); }, []);
  if (!ready) return null;
  return (
    <GestureHandlerRootView key={language} style={{ flex: 1, direction: language === "ar" ? "rtl" : "ltr" }}>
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
