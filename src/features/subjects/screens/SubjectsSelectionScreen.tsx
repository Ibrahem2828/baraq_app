import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { SubjectMiniCard } from "../../../components/cards";
import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { useAuth } from "../../../hooks/useAuth";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import {
  useAttachUserSubjectMutation,
  useDeleteUserSubjectMutation,
  useSubjectsQuery,
  useUserSubjectsQuery,
} from "../api/subjectsQueries";
import type { Subject, UserSubject } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "SubjectsSelection">;

const findUserSubjectBySubjectId = (
  userSubjects: UserSubject[] | undefined,
  subjectId: number,
): UserSubject | undefined =>
  userSubjects?.find((userSubject) => userSubject.subject.id === subjectId);

export const SubjectsSelectionScreen = ({ navigation }: Props) => {
  const { studentProfile } = useAuth();
  const setHasCompletedSubjectsSelection = useAppStore(
    (state) => state.setHasCompletedSubjectsSelection,
  );
  const [pendingSubjectId, setPendingSubjectId] = useState<number | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const subjectFilters = useMemo(
    () => ({
      page_size: 100,
      education_stage: studentProfile?.education_stage ?? undefined,
      grade_level: studentProfile?.grade_level ?? undefined,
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

  if (subjectsQuery.isLoading || userSubjectsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل المواد..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (subjectsQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={subjectsQuery.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void subjectsQuery.refetch()}
          title="فشل تحميل المواد"
        />
      </AppShell>
    );
  }

  if (userSubjectsQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={userSubjectsQuery.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void userSubjectsQuery.refetch()}
          title="فشل تحميل موادك المختارة"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#1FA463"
          description="اختيار المواد يساعد برّاق في إنشاء خطط واختبارات أنسب، ويمكنك التخطي والعودة لاحقًا."
          imageSource={assets.characters.rasheed.pointing}
          name="رشيد"
          role="الإرشاد وتحسين التجربة"
          statusLabel="متاح جزئيًا"
          title="اختر موادك الدراسية"
        />

        <AppCard style={{ gap: spacing.md }} variant="muted">
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge label={`${selectedCount} مواد مختارة`} tone="blue" />
            {studentProfile?.education_stage_name ? (
              <AppBadge label={studentProfile.education_stage_name} tone="green" />
            ) : null}
            {studentProfile?.grade_level ? (
              <AppBadge label={studentProfile.grade_level} tone="purple" />
            ) : null}
          </View>
        </AppCard>

        {subjects.length === 0 ? (
          <View style={{ gap: spacing.md }}>
            <AppEmptyState
              description="يمكنك العودة إلى الرئيسية الآن والرجوع لاحقًا عندما تتوفر المواد."
              imageSource={assets.empty.subjects}
              title="لا توجد مواد متاحة حاليًا"
            />
            <AppButton
              fullWidth
              onPress={() => navigation.navigate("Home")}
              title="العودة إلى الرئيسية"
              variant="secondary"
            />
          </View>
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
          <AppErrorState compact description={mutationError} imageSource={assets.empty.apiError} title="تعذر تحديث المواد" />
        ) : null}

        {selectedCount > 0 ? (
          <AppSuccessState
            compact
            description="تم حفظ اختيارك للمواد الحالية ويمكنك العودة وتعديلها في أي وقت."
            imageSource={assets.success.subjectsSelected}
            title="موادك جاهزة"
          />
        ) : null}

        <View style={{ gap: spacing.md }}>
          <AppButton
            fullWidth
            onPress={() => {
              setHasCompletedSubjectsSelection(true);
              navigation.navigate("Home");
            }}
            title={selectedCount > 0 ? "حفظ والعودة" : "متابعة بدون مواد"}
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("Home")}
            title="تخطي الآن"
            variant="secondary"
          />
        </View>
      </View>
    </AppShell>
  );
};
