import React, { useMemo, useState } from "react";
import { View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import { AppBadge, AppButton, AppErrorState, AppIcon, AppLoading, AppText } from "../../../components/ui";
import { BaraqSectionHeader, BaraqSelectableCard } from "../../../design/components";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuth } from "../../../hooks/useAuth";
import { AppStackParamList } from "../../../navigation/types";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import type { Subject, UserSubject } from "../types";
import {
  useAttachUserSubjectMutation,
  useDeleteUserSubjectMutation,
  useSubjectsQuery,
  useUserSubjectsQuery,
} from "../api/subjectsQueries";
import { navigateToTab } from "../../../navigation/navigateToTab";

type Props = NativeStackScreenProps<AppStackParamList, "SubjectsSelection">;

const selectedEntry = (entries: UserSubject[] | undefined, subjectId: number) =>
  entries?.find((entry) => entry.subject.id === subjectId);

export const SubjectsSelectionScreen = ({ navigation }: Props) => {
  const { studentProfile } = useAuth();
  const setCompleted = useAppStore((state) => state.setHasCompletedSubjectsSelection);
  const [pendingSubjectId, setPendingSubjectId] = useState<number | null>(null);
  const [mutationMessage, setMutationMessage] = useState<string | null>(null);
  const filters = useMemo(
    () => ({
      page_size: 100,
      education_stage: studentProfile?.education_stage ?? undefined,
      grade_level: studentProfile?.grade_level ?? undefined,
      is_active: true,
    }),
    [studentProfile?.education_stage, studentProfile?.grade_level],
  );
  const subjectsQuery = useSubjectsQuery(filters);
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const attachMutation = useAttachUserSubjectMutation();
  const deleteMutation = useDeleteUserSubjectMutation();
  const subjects = subjectsQuery.data?.results ?? [];
  const selectedSubjects = userSubjectsQuery.data?.results ?? [];
  const selectedCount = userSubjectsQuery.data?.count ?? selectedSubjects.length;

  const toggleSubject = async (subject: Subject) => {
    const existing = selectedEntry(selectedSubjects, subject.id);
    setPendingSubjectId(subject.id);
    setMutationMessage(null);
    try {
      if (existing) {
        await deleteMutation.mutateAsync(existing.id);
        if (selectedCount <= 1) setCompleted(false);
      } else {
        await attachMutation.mutateAsync(subject.id);
      }
    } catch (error) {
      setMutationMessage(error instanceof Error ? error.message : "تعذر تحديث المواد المختارة.");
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

  if (subjectsQuery.isError || userSubjectsQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={subjectsQuery.error?.message ?? userSubjectsQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => {
            void subjectsQuery.refetch();
            void userSubjectsQuery.refetch();
          }}
          title="تعذر تحميل المواد"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <BaraqSectionHeader
            description="يلزم اختيار مادة واحدة على الأقل لإكمال إعداد الحساب."
            title="اختر موادك الدراسية"
          />
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge
              icon={<AppIcon color="brand.green" name="checkmark-circle-outline" size={13} />}
              label={`${selectedCount} مواد مختارة`}
              tone="green"
            />
            {studentProfile?.education_stage_name ? (
              <AppBadge
                icon={<AppIcon color="brand.purple" name="school-outline" size={13} />}
                label={studentProfile.education_stage_name}
                tone="purple"
              />
            ) : null}
          </View>
        </View>

        {subjects.length ? (
          <View style={{ gap: spacing.md }}>
            {subjects.map((subject, index) => {
              const selected = Boolean(selectedEntry(selectedSubjects, subject.id));
              const pending = pendingSubjectId === subject.id;

              return (
                <FadeInView key={subject.id} delay={index * 60}>
                  <BaraqSelectableCard onPress={() => void toggleSubject(subject)} selected={selected}>
                    <View style={{ gap: spacing.sm }}>
                      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
                        <AppIcon color={selected ? "brand.primary" : "text.secondary"} name="book-outline" size={18} />
                        <View style={{ flex: 1, gap: 2 }}>
                          <AppText variant="title" weight="semiBold">
                            {subject.name}
                          </AppText>
                          <AppText color="text.secondary" variant="bodySmall">
                            {subject.description || subject.education_stage_name}
                          </AppText>
                        </View>
                        {selected ? <AppIcon color="brand.primary" name="checkmark-circle" size={20} /> : null}
                      </View>
                      <AppText color={selected ? "brand.primary" : "text.muted"} variant="caption">
                        {pending ? "جارٍ التحديث..." : selected ? "تم الاختيار" : "اضغط للاختيار"}
                      </AppText>
                    </View>
                  </BaraqSelectableCard>
                </FadeInView>
              );
            })}
          </View>
        ) : (
          <AppErrorState
            description="لا توجد مواد مناسبة لبيانات ملفك. حدّث الملف ثم أعد المحاولة."
            title="لا توجد مواد"
          />
        )}

        {mutationMessage ? <AppErrorState compact description={mutationMessage} title="تعذر تحديث المواد" /> : null}

        <AppButton
          disabled={selectedCount < 1}
          fullWidth
          leftIcon={
            <AppIcon
              color={selectedCount < 1 ? "text.disabled" : "text.inverse"}
              name="arrow-forward-circle-outline"
              size={18}
            />
          }
          onPress={() => {
            setCompleted(true);
            navigateToTab(navigation, "Home");
          }}
          title="بدء الاستخدام"
        />
      </View>
    </AppShell>
  );
};
