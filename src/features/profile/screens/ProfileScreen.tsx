import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppButton, AppCard, AppErrorState, AppLoading, AppScreen, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { useAuth } from "../../../hooks/useAuth";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useStudentProfileQuery } from "../api/profileQueries";

type Props = NativeStackScreenProps<AppStackParamList, "Profile">;

export const ProfileScreen = ({ navigation }: Props) => {
  const { logout, user, studentProfile } = useAuth();
  const resetSubjectsSelection = useAppStore((state) => state.resetSubjectsSelection);
  const profileQuery = useStudentProfileQuery();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });

  if (profileQuery.isLoading || userSubjectsQuery.isLoading) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جاري تحميل الملف الشخصي..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (profileQuery.isError) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={profileQuery.error.message}
          onRetry={() => void profileQuery.refetch()}
          title="فشل تحميل الملف الدراسي"
        />
      </AppScreen>
    );
  }

  const resolvedProfile = profileQuery.data ?? studentProfile;
  const selectedSubjects = userSubjectsQuery.data?.results ?? [];

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            الملف الشخصي
          </AppText>
          <AppText color="text.secondary" variant="body">
            راجع بيانات حسابك وملفك الدراسي والمواد المختارة.
          </AppText>
        </View>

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

        <View style={{ gap: spacing.md }}>
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("EditProfile")}
            title="تعديل بيانات الحساب"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("EditProfile")}
            title="تعديل الملف الدراسي"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={resetSubjectsSelection}
            title="إدارة المواد"
            variant="secondary"
          />
          <AppButton fullWidth onPress={logout} title="تسجيل الخروج" variant="danger" />
        </View>
      </View>
    </AppScreen>
  );
};
