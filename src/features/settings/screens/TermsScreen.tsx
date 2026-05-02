import React from "react";
import { View } from "react-native";

import { AppCard, AppScreen, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

export const TermsScreen = () => (
  <AppScreen backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">
          شروط الاستخدام
        </AppText>
        <AppText color="text.secondary" variant="body">
          سيتم استكمال شروط الاستخدام الرسمية قبل الإطلاق الخارجي.
        </AppText>
      </View>

      <AppCard style={{ gap: spacing.sm }} variant="elevated">
        <AppText color="text.secondary" variant="bodySmall">
          استخدم هذه النسخة لأغراض الاختبار فقط، مع توقع تغييرات وظيفية قبل Beta العامة.
        </AppText>
      </AppCard>
    </View>
  </AppScreen>
);
