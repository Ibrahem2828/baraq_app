import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppCard, AppScreen, AppText } from "../../../components/ui";
import { appBuildNumber, appVersion, formatAppVersion } from "../../../config/appInfo";
import { spacing } from "../../../theme";

export const AboutScreen = () => (
  <AppScreen backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">{ui("حول برّاق")}</AppText>
        <AppText color="text.secondary" variant="body">{ui("برّاق تطبيق تعلّم عربي يركز على التخطيط الدراسي، الاختبارات، ومتابعة التقدم.")}</AppText>
      </View>

      <AppCard style={{ gap: spacing.sm }} variant="elevated">
        <AppText variant="title" weight="bold">{formatAppVersion(appVersion, appBuildNumber)}</AppText>
        <AppText color="text.secondary" variant="bodySmall">{ui("للدعم أو للإبلاغ عن مشكلة، استخدم «الدعم الفني» من صفحة حسابي.")}</AppText>
      </AppCard>
    </View>
  </AppScreen>
);
