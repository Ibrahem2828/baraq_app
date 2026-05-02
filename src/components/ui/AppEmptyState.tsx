import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { colors, spacing } from "../../theme";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { AppText } from "./AppText";

type AppEmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export const AppEmptyState = ({
  actionLabel,
  description,
  illustration,
  onAction,
  style,
  title,
}: AppEmptyStateProps) => (
  <AppCard style={style} variant="muted">
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.lg,
      }}
    >
      {illustration ?? (
        <View
          style={{
            width: 68,
            height: 68,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 999,
            backgroundColor: colors.neutral.white,
          }}
        >
          <AppText variant="title" weight="bold">
            ∅
          </AppText>
        </View>
      )}
      <View style={{ alignItems: "center", gap: spacing.xs }}>
        <AppText align="center" variant="title" weight="semiBold">
          {title}
        </AppText>
        {description ? (
          <AppText align="center" color="text.secondary" variant="bodySmall">
            {description}
          </AppText>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <AppButton onPress={onAction} size="sm" title={actionLabel} variant="secondary" />
      ) : null}
    </View>
  </AppCard>
);
