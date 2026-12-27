import { ui , uiFormat } from "../../config/language";
import React, { PropsWithChildren } from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../components/ui";
import { spacing } from "../../theme";

type BaraqCoachMarkProps = PropsWithChildren<{
  description: string;
  onDismiss: () => void;
  title: string;
  visible: boolean;
}>;

export const BaraqCoachMark = ({ children, description, onDismiss, title, visible }: BaraqCoachMarkProps) => (
  <View style={{ gap: spacing.sm }}>
    {children}
    {visible ? (
      <View accessibilityLiveRegion="polite">
        <AppCard style={{ gap: spacing.sm }} variant="muted">
          <AppText variant="title" weight="bold">{title}</AppText>
          <AppText color="text.secondary" variant="bodySmall">{description}</AppText>
          <AppButton accessibilityLabel={uiFormat("فهمت: {0}", title)} onPress={onDismiss} size="sm" title={ui("فهمت")} variant="secondary" />
        </AppCard>
      </View>
    ) : null}
  </View>
);