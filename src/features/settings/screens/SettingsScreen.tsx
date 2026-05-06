import React from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import { useAuth } from "../../../hooks/useAuth";

type Props = NativeStackScreenProps<AppStackParamList, "Settings">;

export const SettingsScreen = ({ navigation }: Props) => {
  const { logout } = useAuth();
  const resetOnboarding = useAppStore((state) => state.resetOnboarding);

  const confirmLogout = () => {
    Alert.alert("هل تريد تسجيل الخروج؟", "", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "تسجيل الخروج",
        style: "destructive",
        onPress: () => {
          void logout();
        },
      },
    ]);
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.md }}>
            <View style={{ flex: 1, gap: spacing.sm }}>
              <AppText variant="h2" weight="bold">
                الإعدادات
              </AppText>
              <AppText color="text.secondary" variant="body">
                نقاط وصول سريعة للحساب والشخصيات والمساعدة والتطوير.
              </AppText>
            </View>
            <View>
              <AppButton
                onPress={() => navigation.navigate("CharactersHub")}
                size="sm"
                title="الشخصيات"
                variant="secondary"
              />
            </View>
          </View>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppButton fullWidth onPress={() => navigation.navigate("CharactersHub")} title="الشخصيات" variant="secondary" />
          <AppButton fullWidth onPress={() => navigation.navigate("Sources")} title="مصادري الدراسية" variant="secondary" />
          <AppButton fullWidth onPress={() => navigation.navigate("SourceUpload")} title="رفع مصدر" variant="secondary" />
          <AppButton fullWidth onPress={() => navigation.navigate("Profile")} title="الملف الشخصي" variant="secondary" />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("SubjectsSelection")}
            title="اختيار المواد"
            variant="secondary"
          />
          <AppButton fullWidth onPress={() => navigation.navigate("ApiDebug")} title="API Debug" variant="ghost" />
          <AppButton fullWidth onPress={() => navigation.navigate("About")} title="حول برّاق" variant="secondary" />
          <AppButton fullWidth onPress={resetOnboarding} title="إعادة عرض Onboarding" variant="secondary" />
          {__DEV__ ? (
            <AppButton
              fullWidth
              onPress={() => navigation.navigate("DesignSystemPreview")}
              title="Design System Preview"
              variant="ghost"
            />
          ) : null}
          <AppButton fullWidth onPress={confirmLogout} title="تسجيل الخروج" variant="danger" />
        </AppCard>
      </View>
    </AppShell>
  );
};
