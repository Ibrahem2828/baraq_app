import { ui , uiFormat } from "../../../config/language";
import React from "react";
import { Image, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppDivider,
  AppErrorState,
  AppIcon,
  type AppIconName,
  AppListRow,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { radius, spacing, withOpacity } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useStudentSourcesQuery } from "../../sources/api/sourcesQueries";
import { useSourceCollectionsQuery } from "../../sources/api/sourceCollectionsQueries";
import { useStudentProfileQuery } from "../api/profileQueries";
import { useAuth } from "../../../hooks/useAuth";
import { isHealthFaculty, STUDENT_TYPE_LABELS, studyYearLabel } from "../utils/studentType";
import { roleLabel } from "../utils/roleLabel";
import { navigateToTab } from "../../../navigation/navigateToTab";

type Props = NativeStackScreenProps<AppStackParamList, "Profile">;

type ProfileDetailRowProps = {
  icon: AppIconName;
  label: string;
  value: string;
};

const ProfileDetailRow = ({ icon, label, value }: ProfileDetailRowProps) => {
  const { colors } = useAppTheme();

  return (
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: radius.full,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: withOpacity(colors.brand.primary, 10),
        }}
      >
        <AppIcon color="brand.primary" name={icon} size={15} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText color="text.muted" variant="caption">
          {label}
        </AppText>
        <AppText color="text.primary" variant="bodySmall" weight="medium">
          {value}
        </AppText>
      </View>
    </View>
  );
};

export const ProfileScreen = ({ navigation }: Props) => {
  const { user, studentProfile } = useAuth();
  const profileQuery = useStudentProfileQuery();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const sourcesQuery = useStudentSourcesQuery();
  const collectionsQuery = useSourceCollectionsQuery();

  if (profileQuery.isLoading || userSubjectsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل الملف الشخصي...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (profileQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={profileQuery.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void profileQuery.refetch()}
          title={ui("فشل تحميل الملف الدراسي")}
        />
      </AppShell>
    );
  }

  const resolvedProfile = profileQuery.data ?? studentProfile;
  const selectedSubjects = userSubjectsQuery.data?.results ?? [];
  const sourcesCount = sourcesQuery.data?.count ?? sourcesQuery.data?.results.length ?? 0;
  const collectionsCount = collectionsQuery.data?.count ?? collectionsQuery.data?.results.length ?? 0;
  const isProfileComplete = Boolean(resolvedProfile?.is_setup_completed);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
            <Image
              resizeMode="contain"
              source={assets.characters.rasheed.happy}
              style={{ width: 88, height: 88 }}
            />
            <View style={{ flex: 1, gap: spacing.sm }}>
              <AppText variant="h2" weight="bold">{ui("الملف الشخصي")}</AppText>
              <AppText color="text.secondary" variant="body">{ui("راجع بيانات حسابك وملفك الدراسي والمواد المختارة.")}</AppText>
              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
                <AppBadge label={isProfileComplete ? ui("مكتمل") : ui("غير مكتمل")} tone={isProfileComplete ? "green" : "gold"} />
                <AppBadge label={uiFormat("{0} مواد", selectedSubjects.length)} tone="blue" />
                <AppBadge label={uiFormat("{0} مصادر", sourcesQuery.isError ? 0 : sourcesCount)} tone="purple" />
                <AppBadge label={uiFormat("{0} مجلدات", collectionsQuery.isError ? 0 : collectionsCount)} tone="green" />
              </View>
            </View>
          </View>
        </AppCard>

        <FadeInView delay={60}>
          <AppCard style={{ gap: spacing.md }} variant="elevated">
            <BaraqSectionHeader showThread={false} title={ui("بيانات الحساب")} />
            <ProfileDetailRow icon="person-outline" label={ui("الاسم")} value={user?.full_name || "-"} />
            <ProfileDetailRow icon="mail-outline" label={ui("البريد")} value={user?.email || "-"} />
            <ProfileDetailRow icon="call-outline" label={ui("الهاتف")} value={user?.phone_number || ui("غير مضاف")} />
            {roleLabel(user?.role) ? (
              <ProfileDetailRow icon="shield-outline" label={ui("الدور")} value={roleLabel(user?.role) ?? ""} />
            ) : null}
          </AppCard>
        </FadeInView>

        <FadeInView delay={120}>
          <AppCard style={{ gap: spacing.md }} variant="default">
            <BaraqSectionHeader showThread={false} title={ui("الملف الدراسي")} />
            <ProfileDetailRow
              icon="school-outline"
              label={ui("المرحلة")}
              value={resolvedProfile?.education_stage_name || ui("غير محددة")}
            />
            {isHealthFaculty(resolvedProfile?.faculty) ? (
              <>
                <ProfileDetailRow icon="medkit-outline" label={ui("نوع الدراسة")} value={STUDENT_TYPE_LABELS[resolvedProfile.faculty]} />
                <ProfileDetailRow
                  icon="layers-outline"
                  label={ui("السنة الدراسية")}
                  value={typeof resolvedProfile.study_year === "number" ? studyYearLabel(resolvedProfile.study_year) : ui("غير محددة")}
                />
              </>
            ) : (
              <ProfileDetailRow icon="layers-outline" label={ui("الصف")} value={resolvedProfile?.grade_level || ui("غير محدد")} />
            )}
            <ProfileDetailRow
              icon="ribbon-outline"
              label={resolvedProfile?.independent_curriculum ? ui("المنهج أو المجال المستقل") : ui("التخصص")}
              value={resolvedProfile?.independent_curriculum || resolvedProfile?.specialization || ui("غير محدد")}
            />
            <ProfileDetailRow
              icon="flag-outline"
              label={ui("الهدف الدراسي")}
              value={resolvedProfile?.study_goal || ui("غير محدد")}
            />
            <ProfileDetailRow
              icon="time-outline"
              label={ui("ساعات الدراسة اليومية")}
              value={String(resolvedProfile?.daily_study_hours ?? ui("غير محددة"))}
            />
          </AppCard>
        </FadeInView>

        <FadeInView delay={180}>
          <AppCard style={{ gap: spacing.md }} variant="default">
            <BaraqSectionHeader showThread={false} title={ui("المواد المختارة")} />
            {selectedSubjects.length === 0 ? (
              <AppText color="text.muted" variant="caption">{ui("لا توجد مواد مختارة حاليًا.")}</AppText>
            ) : (
              <View style={{ gap: spacing.sm }}>
                {selectedSubjects.map((item) => (
                  <View
                    key={item.id}
                    style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}
                  >
                    <AppIcon color="brand.blue" name="book-outline" size={16} />
                    <AppText color="text.secondary" variant="bodySmall">
                      {item.subject.name}
                    </AppText>
                  </View>
                ))}
              </View>
            )}
          </AppCard>
        </FadeInView>

        <FadeInView delay={240}>
          <AppCard style={{ gap: spacing.md }} variant="default">
            <BaraqSectionHeader showThread={false} title={ui("مكتبتي الدراسية")} />
            <AppText color="text.secondary" variant="bodySmall">
              {sourcesQuery.isError
                ? ui("تعذر تحميل عدد المصادر الآن.")
                : uiFormat("لديك {0} مجلدات و{1} مصادر محفوظة.", collectionsCount, sourcesCount)}
            </AppText>
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="brand.primary" name="library-outline" size={16} />}
              onPress={() => navigateToTab(navigation, "Library")}
              title={ui("فتح المكتبة")}
              variant="secondary"
            />
          </AppCard>
        </FadeInView>

        <AppCard style={{ gap: spacing.xs }} variant="elevated">
          <AppListRow
            icon="create-outline"
            label={ui("تعديل بيانات الحساب")}
            onPress={() => navigation.navigate("EditProfile")}
          />
          <AppDivider inset={spacing.xs} />
          <AppListRow
            icon="school-outline"
            label={isProfileComplete ? ui("تعديل الملف الدراسي") : ui("إكمال الملف الدراسي")}
            onPress={() => navigation.navigate("ProfileSetup")}
          />
          <AppDivider inset={spacing.xs} />
          <AppListRow
            icon="book-outline"
            label={ui("اختيار المواد")}
            onPress={() => navigation.navigate("SubjectsSelection")}
          />
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="settings-outline" label={ui("الإعدادات")} onPress={() => navigateToTab(navigation, "Account")} />
        </AppCard>
      </View>
    </AppShell>
  );
};
