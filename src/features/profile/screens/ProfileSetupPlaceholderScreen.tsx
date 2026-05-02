import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import { useAuth } from "../../../hooks/useAuth";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";

export const ProfileSetupPlaceholderScreen = () => {
  const { logout } = useAuth();
  const bypassProfileSetupPlaceholder = useAppStore(
    (state) => state.bypassProfileSetupPlaceholder,
  );

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ gap: spacing.sm }}>
            <AppText variant="h2" weight="bold">
              تم تسجيل الدخول بنجاح
            </AppText>
            <AppText color="text.secondary" variant="body">
              تم تسجيل الدخول بنجاح. إعداد الملف الدراسي سيتم بناؤه في المرحلة القادمة.
            </AppText>
          </View>

          <View style={{ gap: spacing.md }}>
            <AppButton
              fullWidth
              onPress={bypassProfileSetupPlaceholder}
              title="متابعة إلى الصفحة الرئيسية مؤقتًا"
            />
            <AppButton fullWidth onPress={logout} title="تسجيل الخروج" variant="danger" />
          </View>
        </AppCard>
      </View>
    </AppScreen>
  );
};
