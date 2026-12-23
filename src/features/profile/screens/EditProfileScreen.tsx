import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";
import { z } from "zod";

import { AppSelectField, AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppErrorState, AppIcon, AppLoading, AppScreen, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { StudentTypeFields } from "../components/StudentTypeFields";
import { healthProfileSelection, schoolStages, studentTypeOf, type StudentType } from "../utils/studentType";
import { AppStackParamList } from "../../../navigation/types";
import { useAuth } from "../../../hooks/useAuth";
import { spacing } from "../../../theme";
import {
  useEducationStagesQuery,
  useUpdateCurrentUserMutation,
  useUpdateStudentProfileMutation,
} from "../api/profileQueries";

type Props = NativeStackScreenProps<AppStackParamList, "EditProfile">;

const editProfileSchema = z.object({
  student_type: z.enum(["school", "medicine", "pharmacy", "dentistry"]),
  full_name: z.string().trim().min(2, "أدخل الاسم الكامل."),
  phone_number: z.string().trim().optional(),
  education_stage: z.number({ error: "اختر المرحلة الدراسية." }).min(1, "اختر المرحلة الدراسية."),
  grade_level: z.string().trim().min(1, "أدخل الصف الدراسي."),
  specialization: z.string().trim().optional(),
  study_goal: z.string().trim().optional(),
  daily_study_hours: z
    .string()
    .trim()
    .optional()
    .refine((value) => {
      if (!value) {
        return true;
      }

      const hours = Number(value);
      return Number.isInteger(hours) && hours >= 1 && hours <= 24;
    }, "أدخل عدد ساعات بين 1 و24 أو اترك الحقل فارغًا."),
});

type EditProfileFormValues = z.infer<typeof editProfileSchema>;

const toOptionalString = (value?: string) => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

export const EditProfileScreen = ({ navigation }: Props) => {
  const { user, studentProfile } = useAuth();
  const educationStagesQuery = useEducationStagesQuery();
  const updateCurrentUserMutation = useUpdateCurrentUserMutation();
  const updateStudentProfileMutation = useUpdateStudentProfileMutation();
  const [isStagePickerOpen, setIsStagePickerOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditProfileFormValues>({
    defaultValues: {
      student_type: studentTypeOf(studentProfile),
      full_name: user?.full_name ?? "",
      phone_number: user?.phone_number ?? "",
      education_stage: studentProfile?.education_stage ?? 0,
      grade_level: studentProfile?.grade_level ?? "",
      specialization: studentProfile?.specialization ?? "",
      study_goal: studentProfile?.study_goal ?? "",
      daily_study_hours: studentProfile?.daily_study_hours
        ? String(studentProfile.daily_study_hours)
        : "",
    },
    resolver: zodResolver(editProfileSchema),
  });

  const selectedStageId = watch("education_stage");
  const studentType = watch("student_type");
  const isHealth = studentType !== "school";
  const selectedYear = isHealth ? Number(watch("grade_level")) || undefined : undefined;
  const stageChoices = useMemo(() => schoolStages(educationStagesQuery.data), [educationStagesQuery.data]);
  const changeType = (type: StudentType) => {
    if (type === studentType) return;
    setValue("student_type", type, { shouldDirty: true });
    const keep = type === studentTypeOf(studentProfile);
    setValue("education_stage", keep ? (studentProfile?.education_stage ?? 0) : 0, { shouldDirty: true });
    setValue("grade_level", keep ? (studentProfile?.grade_level ?? "") : "", { shouldDirty: true });
    setIsStagePickerOpen(false);
  };
  const selectYear = (year: number) => {
    if (studentType === "school") return;
    const selection = healthProfileSelection(educationStagesQuery.data, studentType, year);
    if (!selection) return;
    setValue("education_stage", selection.education_stage, { shouldDirty: true, shouldValidate: true });
    setValue("grade_level", selection.grade_level, { shouldDirty: true, shouldValidate: true });
  };
  const selectedStage = useMemo(
    () => educationStagesQuery.data?.find((stage) => stage.id === selectedStageId),
    [educationStagesQuery.data, selectedStageId],
  );

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateCurrentUserMutation.mutateAsync({
        full_name: values.full_name.trim(),
        phone_number: toOptionalString(values.phone_number) ?? null,
      });

      await updateStudentProfileMutation.mutateAsync({
        education_stage: values.education_stage,
        grade_level: values.grade_level.trim(),
        specialization: toOptionalString(values.specialization),
        study_goal: toOptionalString(values.study_goal),
        daily_study_hours: values.daily_study_hours ? Number(values.daily_study_hours) : undefined,
      });

      navigation.goBack();
    } catch {
      // Errors are rendered inline.
    }
  });

  if (educationStagesQuery.isLoading) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppLoading label="جاري تحميل البيانات..." size="large" style={{ flex: 1 }} />
      </AppScreen>
    );
  }

  if (educationStagesQuery.isError) {
    return (
      <AppScreen backgroundColor="surface.background">
        <AppErrorState
          message={educationStagesQuery.error.message}
          onRetry={() => void educationStagesQuery.refetch()}
          title="فشل تحميل المراحل الدراسية"
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description="حدّث بيانات حسابك وملفك الدراسي دون كسر تدفق الإعداد الأولي."
          title="تعديل الملف الشخصي"
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="full_name"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.full_name?.message}
                label="الاسم الكامل"
                leftElement={<AppIcon color="text.secondary" name="person-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          <Controller
            control={control}
            name="phone_number"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.phone_number?.message}
                keyboardType="phone-pad"
                label="رقم الهاتف"
                leftElement={<AppIcon color="text.secondary" name="call-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value ?? ""}
              />
            )}
          />

          <StudentTypeFields
            onTypeChange={changeType}
            onYearChange={selectYear}
            stages={educationStagesQuery.data ?? []}
            studentType={studentType}
            studyYear={selectedYear}
            yearError={isHealth && errors.education_stage ? "اختر السنة الدراسية." : undefined}
          />

          {isHealth ? null : <Controller
            control={control}
            name="education_stage"
            render={() => (
              <AppSelectField
                error={errors.education_stage?.message}
                label="المرحلة الدراسية"
                leftElement={<AppIcon color="text.secondary" name="school-outline" size={18} />}
                onPress={() => setIsStagePickerOpen((value) => !value)}
                required
                value={selectedStage?.name}
              />
            )}
          />}

          {!isHealth && isStagePickerOpen ? (
            <View style={{ gap: spacing.sm }}>
              {stageChoices.map((stage) => {
                const isSelected = stage.id === selectedStageId;

                return (
                  <AppButton
                    key={stage.id}
                    leftIcon={
                      isSelected ? <AppIcon color="text.inverse" name="checkmark-circle" size={16} /> : undefined
                    }
                    onPress={() => {
                      setValue("education_stage", stage.id, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      setIsStagePickerOpen(false);
                    }}
                    title={stage.name}
                    variant={isSelected ? "primary" : "secondary"}
                  />
                );
              })}
            </View>
          ) : null}

          {isHealth ? null : <Controller
            control={control}
            name="grade_level"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.grade_level?.message}
                label="الصف الدراسي"
                leftElement={<AppIcon color="text.secondary" name="layers-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />}

          <Controller
            control={control}
            name="specialization"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.specialization?.message}
                label="التخصص"
                leftElement={<AppIcon color="text.secondary" name="ribbon-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value ?? ""}
              />
            )}
          />

          <Controller
            control={control}
            name="study_goal"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.study_goal?.message}
                label="الهدف الدراسي"
                leftElement={<AppIcon color="text.secondary" name="flag-outline" size={18} />}
                multiline
                onBlur={onBlur}
                onChangeText={onChange}
                value={value ?? ""}
              />
            )}
          />

          <Controller
            control={control}
            name="daily_study_hours"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.daily_study_hours?.message}
                keyboardType="number-pad"
                label="ساعات الدراسة اليومية"
                leftElement={<AppIcon color="text.secondary" name="time-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value ?? ""}
              />
            )}
          />

          {updateCurrentUserMutation.error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {updateCurrentUserMutation.error.message}
            </AppText>
          ) : null}

          {updateStudentProfileMutation.error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {updateStudentProfileMutation.error.message}
            </AppText>
          ) : null}

          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="checkmark-circle-outline" size={18} />}
            loading={
              updateCurrentUserMutation.isPending || updateStudentProfileMutation.isPending
            }
            onPress={onSubmit}
            title="حفظ التعديلات"
          />
        </AppCard>
      </View>
    </AppScreen>
  );
};
