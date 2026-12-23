import React, { useMemo, useState } from "react";
import { Alert, View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppTextInput, ChipChoiceField } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { spacing } from "../../../theme";
import { isValidApiDate } from "../../../utils/dates";
import { asciiDigits, authFeedback } from "../../auth/authFeedback";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useCreateExamMutation, useDeleteExamMutation, useExamsQuery } from "../api/examsQueries";
import { ExamCountdownCard } from "../components/ExamCountdownCard";
import { sortExams } from "../utils/examCountdown";

const TITLE_MAX = 120;

export const ExamsScreen = () => {
  const examsQuery = useExamsQuery();
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createMutation = useCreateExamMutation();
  const deleteMutation = useDeleteExamMutation();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const exams = useMemo(() => sortExams(examsQuery.data?.results ?? []), [examsQuery.data]);
  const subjects = subjectsQuery.data?.results ?? [];

  const submit = async () => {
    if (createMutation.isPending) return;
    const cleanTitle = title.trim();
    const cleanDate = asciiDigits(date).trim();
    if (!cleanTitle) return setFormError("أدخل اسم الامتحان.");
    if (cleanTitle.length > TITLE_MAX) return setFormError(`الحد الأقصى ${TITLE_MAX} حرفًا.`);
    if (!isValidApiDate(cleanDate)) return setFormError("أدخل التاريخ بالصيغة 2026-12-20.");
    setFormError(null);
    try {
      await createMutation.mutateAsync({
        title: cleanTitle,
        exam_date: cleanDate,
        ...(subjectId ? { subject: subjectId } : {}),
      });
      setTitle("");
      setDate("");
      setSubjectId(null);
    } catch {
      // The mutation error is rendered below the form.
    }
  };

  const confirmDelete = (id: number, examTitle: string) =>
    Alert.alert("حذف الامتحان", `هل تريد حذف «${examTitle}»؟`, [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: () => deleteMutation.mutate(id) },
    ]);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <BaraqSectionHeader
          description="أضف مواعيد امتحاناتك لتعرف كم يومًا بقي وما المرحلة المناسبة للمراجعة."
          title="العدّ التنازلي للامتحانات"
        />

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="title" weight="semiBold">
            امتحان جديد
          </AppText>
          <AppTextInput
            label="اسم الامتحان"
            leftElement={<AppIcon color="text.secondary" name="create-outline" size={18} />}
            onChangeText={setTitle}
            placeholder="مثال: نهائي علم الأمراض"
            required
            value={title}
          />
          <AppTextInput
            inputDirection="ltr"
            label="تاريخ الامتحان"
            leftElement={<AppIcon color="text.secondary" name="calendar-outline" size={18} />}
            onChangeText={setDate}
            placeholder="2026-12-20"
            required
            value={date}
          />
          {subjects.length > 0 ? (
            <ChipChoiceField
              isSelected={(value) => String(subjectId) === value}
              label="المادة (اختياري)"
              onPress={(value) => setSubjectId((current) => (String(current) === value ? null : Number(value)))}
              options={subjects.map((item) => ({ label: item.subject.name, value: String(item.subject.id) }))}
            />
          ) : null}
          {formError ? (
            <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" variant="bodySmall">
              {formError}
            </AppText>
          ) : null}
          {createMutation.error ? (
            <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" variant="bodySmall">
              {authFeedback(createMutation.error, "تعذّر حفظ الامتحان. حاول مجددًا.")}
            </AppText>
          ) : null}
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
            loading={createMutation.isPending}
            onPress={() => void submit()}
            testID="exam-submit"
            title="إضافة الامتحان"
          />
        </AppCard>

        {examsQuery.isLoading ? <AppLoading label="جارٍ تحميل الامتحانات..." /> : null}

        {examsQuery.isError ? (
          <AppErrorState
            description={authFeedback(examsQuery.error, "تعذّر تحميل الامتحانات.")}
            imageSource={assets.empty.apiError}
            onAction={() => void examsQuery.refetch()}
            title="فشل تحميل الامتحانات"
          />
        ) : null}

        {examsQuery.isSuccess && exams.length === 0 ? (
          <AppEmptyState
            compact
            description="أضف أول امتحان ليظهر هنا مع الأيام المتبقية."
            imageSource={assets.empty.noResults}
            title="لا توجد امتحانات بعد"
          />
        ) : null}

        {exams.map((exam) => (
          <View key={exam.id} style={{ gap: spacing.xs }}>
            <ExamCountdownCard exam={exam} />
            <AppButton
              accessibilityLabel={`حذف ${exam.title}`}
              leftIcon={<AppIcon color="semantic.error" name="trash-outline" size={16} />}
              onPress={() => confirmDelete(exam.id, exam.title)}
              size="sm"
              title="حذف"
              variant="ghost"
            />
          </View>
        ))}
        {deleteMutation.isError ? (
          <AppText accessibilityRole="alert" color="semantic.error" variant="bodySmall">
            تعذّر حذف الامتحان. حاول مجددًا.
          </AppText>
        ) : null}
      </View>
    </AppShell>
  );
};
