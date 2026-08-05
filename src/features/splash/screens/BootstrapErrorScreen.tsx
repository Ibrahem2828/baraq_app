import React from "react";
import { View } from "react-native";

import { AppShell } from "../../../components/layout";
import { AppErrorState } from "../../../components/ui";
import { spacing } from "../../../theme";

export const BootstrapErrorScreen = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <AppShell backgroundColor="surface.background">
    <View style={{ flex: 1, justifyContent: "center", padding: spacing.xl }}>
      <AppErrorState description={message} onAction={onRetry} title="تعذر بدء التطبيق" />
    </View>
  </AppShell>
);
