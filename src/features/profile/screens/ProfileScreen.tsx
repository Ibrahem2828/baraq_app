import React from "react";
import { Image, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppButton, AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useStudentSourcesQuery } from "../../sources/api/sourcesQueries";
import { useSourceCollectionsQuery } from "../../sources/api/sourceCollectionsQueries";
import { useStudentProfileQuery } from "../api/profileQueries";
import { useAuth } from "../../../hooks/useAuth";

type Props = NativeStackScreenProps<AppStackParamList, "Profile">;

export const ProfileScreen = ({ navigation }: Props) => {
  const { user, studentProfile } = useAuth();
  const profileQuery = useStudentProfileQuery();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const sourcesQuery = useStudentSourcesQuery();
  const collectionsQuery = useSourceCollectionsQuery();

  if (profileQuery.isLoading || userSubjectsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل الملف الشخصي..." size="large" style={{ flex: 1 }} />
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
          title="فشل تحميل الملف الدراسي"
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
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.md }}>
            <Image
              resizeMode="contain"
              source={assets.characters.rasheed.happy}
              style={{ width: 88, height: 88 }}
            />
            <View style={{ flex: 1, gap: spacing.sm }}>
              <AppText variant="h2" weight="bold">
                الملف الشخصي
              </AppText>
              <AppText color="text.secondary" variant="body">
                راجع بيانات حسابك وملفك الدراسي والمواد المختارة.
              </AppText>
              <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
                <AppBadge label={isProfileComplete ? "مكتمل" : "غير مكتمل"} tone={isProfileComplete ? "green" : "gold"} />
                <AppBadge label={`${selectedSubjects.length} مواد`} tone="blue" />
                <AppBadge label={`${sourcesQuery.isError ? 0 : sourcesCount} مصادر`} tone="purple" />
                <AppBadge label={`${collectionsQuery.isError ? 0 : collectionsCount} مجلدات`} tone="green" />
              </View>
            </View>
          </View>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="title" weight="bold">
            بيانات الحساب
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الاسم: {user?.full_name || "-"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            البريد: {user?.email || "-"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الهاتف: {user?.phone_number || "غير مضاف"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الدور: {user?.role || "-"}
          </AppText>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <AppText variant="title" weight="bold">
            الملف الدراسي
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            المرحلة: {resolvedProfile?.education_stage_name || "غير محددة"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الصف: {resolvedProfile?.grade_level || "غير محدد"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            التخصص: {resolvedProfile?.specialization || "غير محدد"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            الهدف الدراسي: {resolvedProfile?.study_goal || "غير محدد"}
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            ساعات الدراسة اليومية: {resolvedProfile?.daily_study_hours ?? "غير محددة"}
          </AppText>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <AppText variant="title" weight="bold">
            المواد المختارة
          </AppText>
          {selectedSubjects.length === 0 ? (
            <AppText color="text.muted" variant="caption">
              لا توجد مواد مختارة حاليًا.
            </AppText>
          ) : (
            selectedSubjects.map((item) => (
              <AppText key={item.id} color="text.secondary" variant="bodySmall">
                {item.subject.name}
              </AppText>
            ))
          )}
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <AppText variant="title" weight="bold">
            مكتبتي الدراسية
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            {sourcesQuery.isError
              ? "تعذر تحميل عدد المصادر الآن."
              : `لديك ${collectionsCount} مجلدات و${sourcesCount} مصادر محفوظة.`}
          </AppText>
          <AppButton fullWidth onPress={() => navigation.navigate("Sources")} title="فتح المكتبة" variant="secondary" />
        </AppCard>

        <View style={{ gap: spacing.md }}>
          <AppButton fullWidth onPress={() => navigation.navigate("EditProfile")} title="تعديل بيانات الحساب" />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("ProfileSetup")}
            title={isProfileComplete ? "تعديل الملف الدراسي" : "إكمال الملف الدراسي"}
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("SubjectsSelection")}
            title="اختيار المواد"
            variant="secondary"
          />
          <AppButton fullWidth onPress={() => navigation.navigate("Settings")} title="الإعدادات" variant="ghost" />
        </View>
      </View>
    </AppShell>
  );
};
