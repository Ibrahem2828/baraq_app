import { ui } from "../../../config/language";
import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import dayjs from "dayjs";
import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppSelectField, ControlledTextInput } from "../../../components/forms";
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
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { formatApiDate } from "../../../utils/dates";
import { useEnsureProjectMutation } from "../../projects/api/projectsQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useCreateStudyPlanMutation } from "../api/studyPlansQueries";
import {
  buildCreatePayload,
  getSubjectLabel,
  studyPlanCreateSchema,
  type StudyPlanCreateFormValues,
} from "../forms/studyPlanCreateForm";
import type { UserSubject } from "../../subjects/types";
import { SubjectPickerList } from "../../subjects/components/SubjectPickerList";
import { DifficultyField, PlanDateRange } from "../components/create";

type Props = NativeStackScreenProps<AppStackParamList, "StudyPlanCreate">;

export const StudyPlanCreateScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createMutation = useCreateStudyPlanMutation();
  const ensureProject = useEnsureProjectMutation();
  const [isSubjectPickerOpen, setIsSubjectPickerOpen] = useState(false);

  const userSubjects = useMemo(() => userSubjectsQuery.data?.results ?? [], [userSubjectsQuery.data]);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StudyPlanCreateFormValues>({
    defaultValues: {
      subject: 0,
      title: "",
      description: "",
      start_date: formatApiDate(dayjs()),
      end_date: formatApiDate(dayjs().add(7, "day")),
      daily_study_minutes: "60",
      goal: "",
      difficulty_level: "medium",
      generation_type: "manual",
    },
    resolver: zodResolver(studyPlanCreateSchema),
  });

  const selectedSubjectId = watch("subject");
  const selectedDifficulty = watch("difficulty_level");

  const selectedUserSubject = useMemo(
    () => userSubjects.find((userSubject) => userSubject.subject.id === selectedSubjectId),
    [selectedSubjectId, userSubjects],
  );

  const selectSubject = (userSubject: UserSubject) => {
    setValue("subject", userSubject.subject.id, { shouldDirty: true, shouldValidate: true });
    setIsSubjectPickerOpen(false);
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      // The backend refuses a plan outside a project; the student never has to pick one.
      const subjectName = userSubjects.find((item) => item.subject.id === values.subject)?.subject.name;
      const { project } = await ensureProject.mutateAsync({ id: values.subject, name: subjectName });
      const plan = await createMutation.mutateAsync(buildCreatePayload(values, project.public_id));
      navigation.replace("StudyPlanDetails", { planId: plan.id });
    } catch {
      // Normalized mutation error is rendered below.
    }
  });

  if (userSubjectsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل موادك المختارة...")} size="large" style={{ flex: 1 }} />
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
          title={ui("فشل تحميل المواد المختارة")}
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
            description={ui("اختر مادة أولًا لإنشاء خطة دراسية.")}
            imageSource={assets.empty.subjects}
            onAction={() => navigation.navigate("SubjectsSelection")}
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
          accentColor={colors.characters.khota}
          description={ui("ابنِ خطة واضحة لمادة واحدة، مع مدة يومية ومستوى صعوبة مناسب.")}
          imageSource={assets.characters.khota.pointing}
          name={ui("خُطى")}
          role={ui("تنظيم اليوم والخطط")}
          statusLabel={ui("متاح")}
          statusTone="red"
          title={ui("إنشاء خطة دراسية")}
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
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
              onSelect={selectSubject}
              selectedId={selectedSubjectId}
              subjects={userSubjects}
            />
          ) : null}

          <ControlledTextInput
            control={control}
            errors={errors}
            label={ui("عنوان الخطة")}
            name="title"
            placeholder={ui("مثال: مراجعة الرياضيات قبل الاختبار")}
            required
          />
          <ControlledTextInput control={control} errors={errors} label={ui("الوصف")} multiline name="description" placeholder={ui("اختياري")} />
          <ControlledTextInput control={control} errors={errors} label={ui("الهدف")} name="goal" placeholder={ui("اختياري")} />

          <PlanDateRange
            control={control}
            errors={errors}
            getStartDate={() => watch("start_date")}
            onPickEnd={(end) => setValue("end_date", end, { shouldValidate: true })}
          />

          <ControlledTextInput
            control={control}
            errors={errors}
            keyboardType="number-pad"
            label={ui("الدراسة اليومية بالدقائق")}
            name="daily_study_minutes"
            placeholder="60"
            required
          />

          <DifficultyField
            error={errors.difficulty_level?.message}
            onChange={(level) =>
              setValue("difficulty_level", level, { shouldDirty: true, shouldValidate: true })
            }
            value={selectedDifficulty}
          />

          <View style={{ gap: spacing.sm }}>
            <AppText color="text.secondary" variant="bodySmall">{ui("هذا النموذج للإنشاء اليدوي. لإنشاء خطة تلقائيًا من ملفاتك استخدم الذكاء الاصطناعي.")}</AppText>
            <AppButton
              fullWidth
              onPress={() => navigation.replace("AITaskForm", { character: "khota" })}
              title={ui("إنشاء خطة بالذكاء الاصطناعي")}
              variant="secondary"
            />
          </View>

          {ensureProject.error || createMutation.error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {(ensureProject.error ?? createMutation.error)?.message || ui("فشل إنشاء الخطة")}
            </AppText>
          ) : null}

          <AppButton
            fullWidth
            leftIcon={
              !createMutation.isPending ? (
                <AppIcon color="text.inverse" name="add-circle-outline" size={18} />
              ) : undefined
            }
            loading={ensureProject.isPending || createMutation.isPending}
            onPress={onSubmit}
            title={ui("إنشاء الخطة")}
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
