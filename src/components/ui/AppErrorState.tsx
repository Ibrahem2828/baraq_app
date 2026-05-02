import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { colors, spacing } from "../../theme";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { AppText } from "./AppText";

type AppErrorStateProps = {
  title: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
};

export const AppErrorState = ({
  message,
  onRetry,
  retryLabel = "إعادة المحاولة",
  style,
  title,
}: AppErrorStateProps) => (
  <AppCard style={style} variant="outline">
    <View style={{ alignItems: "center", gap: spacing.lg }}>
      <View
        style={{
          width: 68,
          height: 68,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 999,
          backgroundColor: colors.semantic.errorLight,
        }}
      >
        <AppText color="semantic.error" variant="h3" weight="bold">
          !
        </AppText>
      </View>
      <View style={{ alignItems: "center", gap: spacing.xs }}>
        <AppText align="center" variant="title" weight="semiBold">
          {title}
        </AppText>
        {message ? (
          <AppText align="center" color="text.secondary" variant="bodySmall">
            {message}
          </AppText>
        ) : null}
      </View>
      {onRetry ? <AppButton onPress={onRetry} size="sm" title={retryLabel} variant="danger" /> : null}
    </View>
  </AppCard>
);
