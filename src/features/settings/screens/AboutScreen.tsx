import React from "react";
import { View } from "react-native";

import { AppCard, AppScreen, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

export const AboutScreen = () => (
  <AppScreen backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">
          حول برّاق
        </AppText>
        <AppText color="text.secondary" variant="body">
          برّاق تطبيق تعلّم عربي يركز على التخطيط الدراسي، الاختبارات، ومتابعة التقدم.
        </AppText>
      </View>

      <AppCard style={{ gap: spacing.sm }} variant="elevated">
        <AppText color="text.secondary" variant="bodySmall">
          هذه نسخة MVP Beta داخلية. سيتم توسيع المحتوى القانوني والتعريفي لاحقًا.
        </AppText>
      </AppCard>
    </View>
  </AppScreen>
);
