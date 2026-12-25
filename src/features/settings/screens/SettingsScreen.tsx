import React from "react";
import { Alert, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppCard, AppChip, AppDivider, AppListRow, AppText } from "../../../components/ui";
import { appBuildNumber, appVersion, formatAppVersion } from "../../../config/appInfo";
import { getDirectionalRow } from "../../../config/rtl";
import { experienceKeys, clearExperienceFlag } from "../../../services/storage/experienceStorage";
import { themeModeOptions, useAppTheme } from "../../../hooks/useAppTheme";
import { useAuth } from "../../../hooks/useAuth";
import type { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { isRouteAvailable } from "../../../navigation/routeRegistry";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={{ gap: spacing.sm }}>
    <AppText color="text.secondary" variant="label" weight="semiBold">{title}</AppText>
    <AppCard style={{ gap: spacing.xs }} variant="default">{children}</AppCard>
  </View>
);

export const SettingsScreen = ({ navigation }: Props) => {
  const { logout, user } = useAuth();
  const { preference, resolveColor, setPreference } = useAppTheme();
  const initial = (user?.full_name ?? "").trim().charAt(0);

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
        <AppCard
          onPress={() => navigateTo(navigation, "Profile")}
          style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}
          variant="elevated"
        >
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              alignItems: "center",
              backgroundColor: resolveColor("brand.primary"),
              borderRadius: radius.full,
              height: 56,
              justifyContent: "center",
              width: 56,
            }}
          >
            <AppText color="text.inverse" variant="h3" weight="bold">{initial || "؟"}</AppText>
          </View>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="title" weight="bold">{user?.full_name || "حسابي"}</AppText>
            {user?.email ? <AppText color="text.secondary" style={{ writingDirection: "ltr" }} variant="bodySmall">{user.email}</AppText> : null}
            <AppText color="brand.primary" variant="caption" weight="semiBold">عرض الملف الشخصي وتعديله</AppText>
          </View>
        </AppCard>

        <Section title="الدراسة">
          <AppListRow icon="book-outline" label="المواد الدراسية" onPress={() => navigateTo(navigation, "SubjectsSelection")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="ribbon-outline" label="الخطة والاستخدام" onPress={() => navigateTo(navigation, "Subscription")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="notifications-outline" label="الإشعارات" onPress={() => navigateTo(navigation, "Notifications")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="briefcase-outline" label="مساحات العمل" onPress={() => navigateTo(navigation, "Projects")} />
        </Section>

        <Section title="المساعدة">
          <AppListRow icon="chatbubbles-outline" label="الدعم الفني" onPress={() => navigateTo(navigation, "SupportTickets")} />
          {isRouteAvailable("JoinOrganization") ? (
            <>
              <AppDivider inset={spacing.xs} />
              <AppListRow icon="school-outline" label="الانضمام لجهة تعليمية" onPress={() => navigateTo(navigation, "JoinOrganization")} />
            </>
          ) : null}
        </Section>

        <Section title="التطبيق">
          <AppText variant="body" weight="medium">المظهر</AppText>
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm, paddingBottom: spacing.xs }}>
            {themeModeOptions.map((option) => (
              <AppChip
                accessibilityLabel={`تفعيل المظهر ${option.label}`}
                key={option.value}
                label={option.label}
                onPress={() => setPreference(option.value)}
                selected={preference === option.value}
              />
            ))}
          </View>
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="sparkles-outline" label="مراجعة تعريف برّاق" onPress={() => navigateTo(navigation, "OnboardingPreview")} />
          {isRouteAvailable("FirstLecture") ? (
            <>
              <AppDivider inset={spacing.xs} />
              <AppListRow icon="school-outline" label="رحلة أول محاضرة" onPress={() => navigateTo(navigation, "FirstLecture")} />
            </>
          ) : null}
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="refresh-outline" label="إعادة إظهار إرشادات المكتبة" onPress={() => void resetGuides()} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="shield-checkmark-outline" label="سياسة الخصوصية" onPress={() => navigateTo(navigation, "PrivacyPolicy")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="document-text-outline" label="شروط الاستخدام" onPress={() => navigateTo(navigation, "Terms")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="information-circle-outline" label="حول برّاق" onPress={() => navigateTo(navigation, "About")} />
        </Section>

        <Section title="الحساب">
          <AppListRow icon="key-outline" label="تغيير كلمة المرور" onPress={() => navigateTo(navigation, "ChangePassword")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="log-out-outline" label="تسجيل الخروج" onPress={confirmLogout} showChevron={false} tone="danger" />
        </Section>

        <AppText color="text.muted" style={{ textAlign: "center" }} variant="caption">
          {formatAppVersion(appVersion, appBuildNumber)}
        </AppText>
      </View>
    </AppShell>
  );
};
