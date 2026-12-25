import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { AppSelectField, AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppErrorState, AppIcon, AppLoading, AppScreen, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { StudentTypeFields } from "../components/StudentTypeFields";
import {
  buildAccountPayload,
  buildProfilePayload,
  editProfileDefaults,
  editProfileFormSchema,
  facultyYearSelection,
  studentTypeTransition,
  type EditProfileFormValues,
} from "../forms/profileSchema";
import { schoolStages, type StudentType } from "../utils/studentType";
import { AppStackParamList } from "../../../navigation/types";
import { useAuth } from "../../../hooks/useAuth";
import { spacing } from "../../../theme";
import {
  useEducationStagesQuery,
  useUpdateCurrentUserMutation,
  useUpdateStudentProfileMutation,
} from "../api/profileQueries";

type Props = NativeStackScreenProps<AppStackParamList, "EditProfile">;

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
    defaultValues: editProfileDefaults(studentProfile, user),
    resolver: zodResolver(editProfileFormSchema),
  });

  const selectedStageId = watch("education_stage");
  const studentType = watch("student_type");
  const isHealth = studentType !== "school";
  const selectedYear = isHealth ? Number(watch("grade_level")) || undefined : undefined;
  const stageChoices = useMemo(() => schoolStages(educationStagesQuery.data), [educationStagesQuery.data]);
  const changeType = (type: StudentType) => {
    if (type === studentType) return;
    const next = studentTypeTransition(type, studentProfile);
    setValue("student_type", next.student_type, { shouldDirty: true });
    setValue("education_stage", next.education_stage, { shouldDirty: true });
    setValue("grade_level", next.grade_level, { shouldDirty: true });
    setIsStagePickerOpen(false);
  };
  const selectYear = (year: number) => {
    const selection = facultyYearSelection(educationStagesQuery.data, studentType, year);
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
      await updateCurrentUserMutation.mutateAsync(buildAccountPayload(values));

      await updateStudentProfileMutation.mutateAsync(buildProfilePayload(values));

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
            yearError={isHealth ? (errors.education_stage?.message ?? errors.grade_level?.message) : undefined}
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
