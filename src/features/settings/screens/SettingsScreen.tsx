import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { useAuth } from "../../../hooks/useAuth";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";

type Props = NativeStackScreenProps<AppStackParamList, "Settings">;

export const SettingsScreen = ({ navigation }: Props) => {
  const { logout } = useAuth();
  const resetOnboarding = useAppStore((state) => state.resetOnboarding);
  const resetSubjectsSelection = useAppStore((state) => state.resetSubjectsSelection);

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            الإعدادات
          </AppText>
          <AppText color="text.secondary" variant="body">
            إعدادات خفيفة مرتبطة بالحساب وتجربة الاستخدام الحالية.
          </AppText>
        </View>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("Profile")}
            title="الحساب"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={resetSubjectsSelection}
            title="المواد الدراسية"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={resetOnboarding}
            title="إعادة عرض Onboarding"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("About")}
            title="حول برّاق"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("PrivacyPolicy")}
            title="سياسة الخصوصية"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("Terms")}
            title="شروط الاستخدام"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("ApiDebug")}
            title="API Debug"
            variant="ghost"
          />
          {__DEV__ ? (
            <AppButton
              fullWidth
              onPress={() => navigation.navigate("DesignSystemPreview")}
              title="Design System Preview"
              variant="ghost"
            />
          ) : null}
          <AppButton fullWidth onPress={logout} title="تسجيل الخروج" variant="danger" />
        </AppCard>
      </View>
    </AppScreen>
  );
};
