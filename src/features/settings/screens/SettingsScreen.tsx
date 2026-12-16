import React from "react";
import { Alert, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppCard, AppChip, AppDivider, AppIcon, AppListRow, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { experienceKeys, clearExperienceFlag } from "../../../services/storage/experienceStorage";
import { themeModeOptions, useAppTheme } from "../../../hooks/useAppTheme";
import { useAuth } from "../../../hooks/useAuth";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import type { ThemePreference } from "../../../store/themeStore";

const themeModeIcons: Record<ThemePreference, React.ComponentProps<typeof AppIcon>["name"]> = {
  system: "phone-portrait-outline",
  light: "sunny-outline",
  dark: "moon-outline",
  fire: "flame-outline",
};

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

export const SettingsScreen = ({ navigation }: Props) => {
  const { logout } = useAuth();
  const { preference, setPreference } = useAppTheme();

  const confirmLogout = () =>
    Alert.alert("هل تريد تسجيل الخروج؟", "ستُحذف بيانات الجلسة من هذا الجهاز.", [
      { text: "إلغاء", style: "cancel" },
      { text: "تسجيل الخروج", style: "destructive", onPress: () => void logout() },
    ]);

  const resetGuides = async () => {
    await Promise.all([
      clearExperienceFlag("coach", experienceKeys.coachTour("library")),
      clearExperienceFlag("first_time", experienceKeys.firstTimePulse("upload_source")),
    ]);
    Alert.alert("تمت إعادة التهيئة", "ستظهر إرشادات المكتبة الاختيارية عند فتحها مرة أخرى.");
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <BaraqSectionHeader
          description="أدر حسابك وبياناتك الدراسية وخدمات برّاق من مكان واحد."
          title="الحساب والإعدادات"
        />

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="title" weight="bold">المظهر</AppText>
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            {themeModeOptions.map((option) => (
              <AppChip
                accessibilityLabel={`تفعيل المظهر ${option.label}`}
                key={option.value}
                label={option.label}
                leftIcon={
                  <AppIcon
                    color={preference === option.value ? "brand.primary" : "text.secondary"}
                    name={themeModeIcons[option.value]}
                    size={16}
                  />
                }
                onPress={() => setPreference(option.value)}
                selected={preference === option.value}
              />
            ))}
          </View>
        </AppCard>

        <AppCard style={{ gap: spacing.xs }} variant="elevated">
          <AppText variant="title" weight="bold">حسابك</AppText>
          <AppListRow icon="person-outline" label="الملف الشخصي" onPress={() => navigation.navigate("Profile")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="book-outline" label="المواد الدراسية" onPress={() => navigation.navigate("SubjectsSelection")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="school-outline" label="الانضمام لجهة تعليمية" onPress={() => navigation.navigate("JoinOrganization")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="key-outline" label="تغيير كلمة المرور" onPress={() => navigation.navigate("ChangePassword")} />
        </AppCard>

        <AppCard style={{ gap: spacing.xs }} variant="elevated">
          <AppText variant="title" weight="bold">الخدمات</AppText>
          <AppListRow icon="briefcase-outline" label="مساحات العمل" onPress={() => navigation.navigate("Projects")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="ribbon-outline" label="الخطة والاستخدام" onPress={() => navigation.navigate("Subscription")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="notifications-outline" label="الإشعارات" onPress={() => navigation.navigate("Notifications")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="chatbubbles-outline" label="الدعم الفني" onPress={() => navigation.navigate("SupportTickets")} />
        </AppCard>

        <AppCard style={{ gap: spacing.xs }} variant="default">
          <AppText variant="title" weight="bold">المساعدة والتعريف بالتطبيق</AppText>
          <AppText color="text.secondary" variant="bodySmall">
            يمكنك مراجعة التعريف أو إعادة إظهار الإرشاد الاختياري دون تغيير بيانات حسابك.
          </AppText>
          <AppListRow icon="sparkles-outline" label="مراجعة تعريف برّاق" onPress={() => navigation.navigate("OnboardingPreview")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="refresh-outline" label="إعادة إظهار إرشادات المكتبة" onPress={() => void resetGuides()} />
        </AppCard>

        <AppCard style={{ gap: spacing.xs }} variant="default">
          <AppListRow icon="shield-checkmark-outline" label="سياسة الخصوصية" onPress={() => navigation.navigate("PrivacyPolicy")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="document-text-outline" label="شروط الاستخدام" onPress={() => navigation.navigate("Terms")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="information-circle-outline" label="حول برّاق" onPress={() => navigation.navigate("About")} />
        </AppCard>

        <AppCard style={{ gap: spacing.xs }} variant="default">
          <AppListRow icon="log-out-outline" label="تسجيل الخروج" onPress={confirmLogout} showChevron={false} tone="danger" />
        </AppCard>
      </View>
    </AppShell>
  );
};
