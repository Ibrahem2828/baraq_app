import { ui } from "../../../config/language";
import React from "react";
import { Alert, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppCard, AppDivider, AppListRow, AppText } from "../../../components/ui";
import { appBuildNumber, appVersion, formatAppVersion } from "../../../config/appInfo";
import { getDirectionalRow } from "../../../config/rtl";
import { experienceKeys, clearExperienceFlag } from "../../../services/storage/experienceStorage";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { useAuth } from "../../../hooks/useAuth";
import type { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { navigateTo } from "../../../navigation/guardedNavigation";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={{ gap: spacing.sm }}>
    <AppText color="text.secondary" variant="label" weight="semiBold">{title}</AppText>
    <AppCard style={{ gap: spacing.xs }} variant="default">{children}</AppCard>
  </View>
);

export const SettingsScreen = ({ navigation }: Props) => {
  const { logout, user } = useAuth();
  const { resolveColor } = useAppTheme();
  const initial = (user?.full_name ?? "").trim().charAt(0);

  const confirmLogout = () =>
    Alert.alert(ui("هل تريد تسجيل الخروج؟"), ui("ستُحذف بيانات الجلسة من هذا الجهاز."), [
      { text: ui("إلغاء"), style: "cancel" },
      { text: ui("تسجيل الخروج"), style: "destructive", onPress: () => void logout() },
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
            <AppText color="text.inverse" variant="h3" weight="bold">{initial || ui("؟")}</AppText>
          </View>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="title" weight="bold">{user?.full_name || ui("حسابي")}</AppText>
            {user?.email ? <AppText color="text.secondary" style={{ writingDirection: "ltr" }} variant="bodySmall">{user.email}</AppText> : null}
            <AppText color="brand.primary" variant="caption" weight="semiBold">{ui("الملف الأكاديمي")}</AppText>
          </View>
        </AppCard>

        <Section title={ui("الدراسة")}>
          <AppListRow icon="book-outline" label={ui("المواد الدراسية")} onPress={() => navigateTo(navigation, "SubjectsSelection")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="ribbon-outline" label={ui("الاشتراك والتوكنز")} onPress={() => navigateTo(navigation, "Subscription")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="notifications-outline" label={ui("الإشعارات")} onPress={() => navigateTo(navigation, "Notifications")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="briefcase-outline" label={ui("مشاريعي")} onPress={() => navigateTo(navigation, "Projects")} />
        </Section>

        <Section title={ui("المساعدة")}>
          <AppListRow icon="chatbubbles-outline" label={ui("الدعم الفني")} onPress={() => navigateTo(navigation, "SupportTickets")} />
        </Section>

        <Section title={ui("التفضيلات")}>
          <AppListRow icon="notifications-outline" label={ui("تفضيلات الإشعارات")} onPress={() => navigateTo(navigation, "NotificationPreferences")} />
          <AppListRow icon="language-outline" label={ui("اللغة والمظهر")} onPress={() => navigateTo(navigation, "Appearance")} />
          <AppListRow icon="shield-checkmark-outline" label={ui("الخصوصية والأمان")} onPress={() => navigateTo(navigation, "Security")} />
          <AppListRow icon="sparkles-outline" label={ui("مراجعة تعريف برّاق")} onPress={() => navigateTo(navigation, "OnboardingPreview")} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="refresh-outline" label={ui("إعادة إظهار إرشادات المكتبة")} onPress={() => void resetGuides()} />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="information-circle-outline" label={ui("حول برّاق")} onPress={() => navigateTo(navigation, "About")} />
        </Section>

        <Section title={ui("الحساب")}>
          <AppListRow icon="log-out-outline" label={ui("تسجيل الخروج")} onPress={confirmLogout} showChevron={false} tone="danger" />
        </Section>

        <AppText color="text.muted" style={{ textAlign: "center" }} variant="caption">
          {formatAppVersion(appVersion, appBuildNumber)}
        </AppText>
      </View>
    </AppShell>
  );
};
