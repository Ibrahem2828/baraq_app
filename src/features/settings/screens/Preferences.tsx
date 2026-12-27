import { ui } from "../../../config/language";
import React from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useLanguage, saveLanguage } from "../../../store/language";
import { Alert, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppListRow, AppText } from "../../../components/ui";
import { themeModeOptions, useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";

export function AppearanceScreen() {
  const language = useLanguage(state => state.language);
  const [saving, setSaving] = React.useState(false);
  const change = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const next = language === "ar" ? "en" : "ar";
      const result = await saveLanguage(next);
      if (result.restartRequired) {
        Alert.alert(next === "ar" ? "تم حفظ اللغة" : "Language saved", next === "ar" ? "أعد فتح التطبيق لتطبيق اتجاه الواجهة." : "Reopen the app to apply the layout direction.");
      }
    } catch {
      Alert.alert(ui("تعذّر حفظ التفضيلات"));
    } finally { setSaving(false); }
  };
  const { preference, setPreference, motionEnabled, setMotionEnabled } = useAppTheme();
  return (
    <AppShell scroll>
      <View style={{ gap: spacing.lg }}>
        <AppCard style={{ gap: spacing.md }}>
          <AppText weight="bold">{ui("لغة الواجهة")}</AppText>
          <AppText color="brand.primary">{language === "ar" ? ui("العربية (RTL)") : "English (LTR)"}</AppText>
          <AppButton title={language === "ar" ? "English (LTR)" : ui("العربية (RTL)")} loading={saving} onPress={() => void change()} />
        </AppCard>
        <AppCard style={{ gap: spacing.md }}>
          <AppText weight="bold">{ui("المظهر")}</AppText>
          {themeModeOptions.map(option => (
            <AppButton key={option.value} title={option.value === "dark" ? ui("الوضع الداكن الهادئ") : ui(option.label)}
              variant={preference === option.value ? "outline" : "secondary"}
              accessibilityState={{ selected: preference === option.value }} onPress={() => setPreference(option.value)} />
          ))}
          <AppButton title={motionEnabled ? ui("تقليل الحركة") : ui("تفعيل الحركة")} variant="ghost"
            onPress={() => setMotionEnabled(!motionEnabled)} />
        </AppCard>
      </View>
    </AppShell>
  );
}

export function SecurityScreen({ navigation }: NativeStackScreenProps<AppStackParamList, "Security">) {
  const { user, logout } = useAuth();
  return (
    <AppShell scroll>
      <View style={{ gap: spacing.lg }}>
        <AppCard style={{ gap: spacing.md }}>
          <AppText weight="bold">{ui("الجلسة النشطة")}</AppText>
          <AppText>{ui("هذا الجهاز")}</AppText>
          <AppText color="text.muted">{user?.email}</AppText>
          <AppButton title={ui("تسجيل الخروج")} variant="outline" onPress={() => Alert.alert(ui("هل تريد تسجيل الخروج؟"), undefined, [
            { text: ui("إلغاء"), style: "cancel" }, { text: ui("تسجيل الخروج"), style: "destructive", onPress: () => void logout() },
          ])} />
        </AppCard>
        <AppCard style={{ gap: spacing.md }}>
          <AppText weight="bold">{ui("كلمة المرور")}</AppText>
          <AppButton title={ui("تغيير كلمة المرور")} onPress={() => navigation.navigate("ChangePassword")} />
        </AppCard>
        <AppCard>
          <AppListRow icon="shield-checkmark-outline" label={ui("سياسة الخصوصية")} onPress={() => navigation.navigate("PrivacyPolicy")} />
          <AppListRow icon="document-text-outline" label={ui("شروط الاستخدام")} onPress={() => navigation.navigate("Terms")} />
        </AppCard>
      </View>
    </AppShell>
  );
}
