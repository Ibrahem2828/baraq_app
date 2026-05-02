import React, { useMemo, useState } from "react";
import { View } from "react-native";

import { SubjectMiniCard } from "../../../components/cards";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { useAuth } from "../../../hooks/useAuth";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import {
  useAttachUserSubjectMutation,
  useDeleteUserSubjectMutation,
  useSubjectsQuery,
  useUserSubjectsQuery,
} from "../api/subjectsQueries";
import type { Subject, UserSubject } from "../types";

const findUserSubjectBySubjectId = (
  userSubjects: UserSubject[] | undefined,
  subjectId: number,
): UserSubject | undefined =>
  userSubjects?.find((userSubject) => userSubject.subject.id === subjectId);

export const SubjectsSelectionScreen = () => {
  const { logout, studentProfile } = useAuth();
  const setHasCompletedSubjectsSelection = useAppStore(
    (state) => state.setHasCompletedSubjectsSelection,
  );
  const [pendingSubjectId, setPendingSubjectId] = useState<number | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const subjectFilters = useMemo(
    () => ({
      page_size: 100,
      education_stage: studentProfile?.education_stage ?? undefined,
      grade_level: studentProfile?.grade_level,
      is_active: true,
    }),
    [studentProfile?.education_stage, studentProfile?.grade_level],
  );

  const subjectsQuery = useSubjectsQuery(subjectFilters);
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const attachMutation = useAttachUserSubjectMutation();
  const deleteMutation = useDeleteUserSubjectMutation();

  const subjects = subjectsQuery.data?.results ?? [];
  const selectedSubjects = userSubjectsQuery.data?.results ?? [];
  const selectedCount = userSubjectsQuery.data?.count ?? selectedSubjects.length;

  const toggleSubject = async (subject: Subject) => {
    const selectedUserSubject = findUserSubjectBySubjectId(selectedSubjects, subject.id);

    setPendingSubjectId(subject.id);
    setMutationError(null);

    try {
      if (selectedUserSubject) {
        await deleteMutation.mutateAsync(selectedUserSubject.id);
      } else {
        await attachMutation.mutateAsync(subject.id);
      }
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : selectedUserSubject
            ? "فشل حذف المادة."
            : "فشل إضافة المادة.";
      setMutationError(message);
    } finally {
      setPendingSubjectId(null);
    }
  };

  if (!studentProfile || !studentProfile.is_setup_completed) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message="أكمل إعداد الملف الدراسي قبل اختيار المواد."
          title="الملف الدراسي غير مكتمل"
        />
      </AppScreen>
    );
  }

  if (subjectsQuery.isLoading || userSubjectsQuery.isLoading) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل المواد..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (subjectsQuery.isError) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={subjectsQuery.error.message}
          onRetry={() => void subjectsQuery.refetch()}
          title="فشل تحميل المواد"
        />
      </AppScreen>
    );
  }

  if (userSubjectsQuery.isError) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={userSubjectsQuery.error.message}
          onRetry={() => void userSubjectsQuery.refetch()}
          title="فشل تحميل موادك المختارة"
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            اختر موادك الدراسية
          </AppText>
          <AppText color="text.secondary" variant="body">
            سنستخدم هذه المواد لبناء خططك واختباراتك لاحقًا.
          </AppText>
        </View>

        <AppCard style={{ gap: spacing.md }} variant="muted">
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge label={`${selectedCount} مواد مختارة`} tone="blue" />
            {studentProfile.education_stage_name ? (
              <AppBadge label={studentProfile.education_stage_name} tone="green" />
            ) : null}
            {studentProfile.grade_level ? (
              <AppBadge label={studentProfile.grade_level} tone="purple" />
            ) : null}
          </View>
        </AppCard>

        {subjects.length === 0 ? (
          <AppEmptyState
            description="جرّب تعديل الصف أو تأكد من توفر بيانات المواد في الباك."
            title="لا توجد مواد متاحة لهذه المرحلة حاليًا."
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            {subjects.map((subject) => {
              const selectedUserSubject = findUserSubjectBySubjectId(selectedSubjects, subject.id);
              const isSelected = Boolean(selectedUserSubject);
              const isPending = pendingSubjectId === subject.id;

              return (
                <View key={subject.id} style={{ gap: spacing.xs }}>
                  <SubjectMiniCard
                    onPress={() => void toggleSubject(subject)}
                    selected={isSelected}
                    subtitle={subject.description || subject.education_stage_name}
                    title={subject.name}
                  />
                  {isPending ? <AppLoading label="جارٍ التحديث..." /> : null}
                </View>
              );
            })}
          </View>
        )}

        {mutationError ? (
          <AppText color="semantic.error" variant="bodySmall">
            {mutationError}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <AppButton
            disabled={selectedCount < 1}
            fullWidth
            onPress={() => setHasCompletedSubjectsSelection(true)}
            title="متابعة"
          />
          <AppButton fullWidth onPress={logout} title="تسجيل الخروج" variant="ghost" />
        </View>
      </View>
    </AppScreen>
  );
};
