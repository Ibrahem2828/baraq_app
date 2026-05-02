import React from "react";
import { View } from "react-native";

import { AppCard, AppScreen, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

export const PrivacyPolicyScreen = () => (
  <AppScreen backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">
          سياسة الخصوصية
        </AppText>
        <AppText color="text.secondary" variant="body">
          ستتم إضافة سياسة الخصوصية الكاملة قبل الإصدار العام.
        </AppText>
      </View>

      <AppCard style={{ gap: spacing.sm }} variant="elevated">
        <AppText color="text.secondary" variant="bodySmall">
          النسخة الحالية مخصصة للتجربة الداخلية والاختبار الوظيفي فقط.
        </AppText>
      </AppCard>
    </View>
  </AppScreen>
);
