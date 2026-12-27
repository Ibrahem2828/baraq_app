import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { GemCluster } from "../../../components/brand";
import { AppShell } from "../../../components/layout";
import { AppErrorState } from "../../../components/ui";
import { spacing } from "../../../theme";

export const BootstrapErrorScreen = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <AppShell backgroundColor="surface.background">
    <View style={{ flex: 1, justifyContent: "center", gap: spacing.xl, padding: spacing.xl }}>
      <View style={{ alignItems: "center" }}>
        <GemCluster size={72} />
      </View>
      <AppErrorState description={message} onAction={onRetry} title={ui("تعذر بدء التطبيق")} />
    </View>
  </AppShell>
);
