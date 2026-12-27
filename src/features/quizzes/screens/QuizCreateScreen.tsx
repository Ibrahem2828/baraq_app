import { ui } from "../../../config/language";
import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppSelectField, ChipChoiceField, ControlledTextInput } from "../../../components/forms";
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
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { navigateTo, replaceTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useEnsureProjectMutation } from "../../projects/api/projectsQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { SubjectPickerList } from "../../subjects/components/SubjectPickerList";
import { useCreateQuizMutation } from "../api/quizzesQueries";
import {
  buildPayload,
  difficultyOptions,
  getSubjectLabel,
  questionTypeOptions,
  quizCreateSchema,
  quizTypeOptions,
  type QuizCreateFormValues,
} from "../forms/quizCreateForm";
import type { QuestionType } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "QuizCreate">;

export const QuizCreateScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createQuizMutation = useCreateQuizMutation();
  const ensureProject = useEnsureProjectMutation();
  const [isSubjectPickerOpen, setIsSubjectPickerOpen] = useState(false);

  const userSubjects = useMemo(() => userSubjectsQuery.data?.results ?? [], [userSubjectsQuery.data]);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<QuizCreateFormValues>({
    defaultValues: {
      subject: 0,
      title: "",
      description: "",
      topic: "",
      difficulty_level: "medium",
      quiz_type: "practice",
      generation_type: "manual",
      questions_count: "5",
      time_limit_minutes: "",
      question_types: ["mcq"],
    },
    resolver: zodResolver(quizCreateSchema),
  });

  const selectedSubjectId = watch("subject");
  const selectedDifficulty = watch("difficulty_level");
  const selectedQuizType = watch("quiz_type");
  const selectedQuestionTypes = watch("question_types") ?? [];

  const selectedUserSubject = useMemo(
    () => userSubjects.find((userSubject) => userSubject.subject.id === selectedSubjectId),
    [selectedSubjectId, userSubjects],
  );

  const toggleQuestionType = (questionType: QuestionType) => {
    const nextValues = selectedQuestionTypes.includes(questionType)
      ? selectedQuestionTypes.filter((value) => value !== questionType)
      : [...selectedQuestionTypes, questionType];

    setValue("question_types", nextValues, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      // The backend refuses a quiz outside a project; the student never has to pick one.
      const subjectName = userSubjects.find((item) => item.subject.id === values.subject)?.subject.name;
      const { project } = await ensureProject.mutateAsync({ id: values.subject, name: subjectName });
      const quiz = await createQuizMutation.mutateAsync(buildPayload(values, project.public_id));
      replaceTo(navigation, "QuizDetails", { quizId: quiz.id });
    } catch {
      // Mutation error is rendered below.
    }
  });

  if (userSubjectsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل المواد...")} size="large" style={{ flex: 1 }} />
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
          title={ui("فشل تحميل المواد")}
        />
      </AppShell>
    );
  }

  if (userSubjects.length === 0) {
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <View style={{ gap: spacing.md, flex: 1, justifyContent: "center" }}>
          <AppEmptyState
            actionLabel={ui("اختيار المواد")}
            description={ui("اختر مادة أولًا لإنشاء اختبار.")}
            imageSource={assets.empty.subjects}
            onAction={() => navigateTo(navigation, "SubjectsSelection")}
            title={ui("لا توجد مواد مختارة")}
          />
          <AppButton fullWidth onPress={() => navigation.goBack()} title={ui("العودة")} variant="secondary" />
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.fahes}
          description={ui("حدّد المادة ونوع الاختبار وعدد الأسئلة ثم دع فاحص يبني النسخة الأولى.")}
          imageSource={assets.characters.fahes.quiz}
          name={ui("فاحص")}
          role={ui("الاختبارات والمراجعة")}
          statusLabel={ui("متاح")}
          statusTone="blue"
          title={ui("إنشاء اختبار")}
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <BaraqSectionHeader showThread={false} title={ui("بيانات الاختبار")} />

          <Controller
            control={control}
            name="subject"
            render={() => (
              <AppSelectField
                error={errors.subject?.message}
                label={ui("المادة")}
                onPress={() => setIsSubjectPickerOpen((value) => !value)}
                placeholder={ui("اختر المادة")}
                required
                value={getSubjectLabel(selectedUserSubject)}
              />
            )}
          />

          {isSubjectPickerOpen ? (
            <SubjectPickerList
              onSelect={(userSubject) => {
                setValue("subject", userSubject.subject.id, { shouldDirty: true, shouldValidate: true });
                setIsSubjectPickerOpen(false);
              }}
              selectedId={selectedSubjectId}
              subjects={userSubjects}
            />
          ) : null}

          <ControlledTextInput
            control={control}
            errors={errors}
            label={ui("عنوان الاختبار")}
            name="title"
            placeholder={ui("مثال: مراجعة قوانين نيوتن")}
            required
          />
          <ControlledTextInput control={control} errors={errors} label={ui("الوصف")} multiline name="description" placeholder={ui("اختياري")} />
          <ControlledTextInput control={control} errors={errors} label={ui("الموضوع")} name="topic" placeholder={ui("اختياري")} />
          <ControlledTextInput
            control={control}
            errors={errors}
            keyboardType="number-pad"
            label={ui("عدد الأسئلة")}
            name="questions_count"
            placeholder="5"
            required
          />
          <ControlledTextInput
            control={control}
            errors={errors}
            keyboardType="number-pad"
            label={ui("الوقت بالدقائق")}
            name="time_limit_minutes"
            placeholder={ui("اختياري")}
          />

          <ChipChoiceField
            isSelected={(value) => selectedDifficulty === value}
            label={ui("مستوى الصعوبة")}
            onPress={(value) =>
              setValue("difficulty_level", value, { shouldDirty: true, shouldValidate: true })
            }
            options={difficultyOptions}
          />

          <ChipChoiceField
            isSelected={(value) => selectedQuizType === value}
            label={ui("نوع الاختبار")}
            onPress={(value) => setValue("quiz_type", value, { shouldDirty: true, shouldValidate: true })}
            options={quizTypeOptions}
          />

          <View style={{ gap: spacing.sm }}>
            <AppText color="text.secondary" variant="bodySmall">{ui("هذا النموذج للإنشاء اليدوي. لإنشاء اختبار تلقائيًا من ملفاتك استخدم الذكاء الاصطناعي.")}</AppText>
            <AppButton
              fullWidth
              onPress={() => replaceTo(navigation, "AITaskForm", { character: "fahes" })}
              title={ui("إنشاء اختبار من ملفاتك")}
              variant="secondary"
            />
          </View>

          <ChipChoiceField
            isSelected={(value) => selectedQuestionTypes.includes(value)}
            label={ui("أنواع الأسئلة")}
            onPress={toggleQuestionType}
            options={questionTypeOptions}
          />

          {ensureProject.error || createQuizMutation.error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {(ensureProject.error ?? createQuizMutation.error)?.message || ui("فشل إنشاء الاختبار")}
            </AppText>
          ) : null}

          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="sparkles-outline" size={18} />}
            loading={ensureProject.isPending || createQuizMutation.isPending}
            onPress={onSubmit}
            title={ui("إنشاء الاختبار")}
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
