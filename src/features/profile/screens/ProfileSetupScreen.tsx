import { ui } from "../../../config/language";
import { SetupSteps } from "../../onboarding/components/SetupSteps";
import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppSelectField, AppTextInput } from "../../../components/forms";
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
import { BaraqSelectableCard } from "../../../design/components";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuth } from "../../../hooks/useAuth";
import { AppStackParamList } from "../../../navigation/types";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { authFeedback } from "../../auth/authFeedback";
import {
  useEducationStagesQuery,
  useSetupStudentProfileMutation,
} from "../api/profileQueries";
import { StudentTypeFields } from "../components/StudentTypeFields";
import {
  buildProfilePayload,
  facultyYearSelection,
  profileFormSchema,
  profileSetupDefaults,
  studentTypeTransition,
  type ProfileFormValues,
} from "../forms/profileSchema";
import type { EducationStage } from "../types";
import { schoolStages, type StudentType } from "../utils/studentType";

type Props = NativeStackScreenProps<AppStackParamList, "ProfileSetup">;

export const ProfileSetupScreen = ({ navigation }: Props) => {

  const { studentProfile } = useAuth();
  const submitting = useRef(false);
  const [incomplete, setIncomplete] = useState(false);
  const stagesQuery = useEducationStagesQuery();
  const setupMutation = useSetupStudentProfileMutation();
  const resetSubjectsSelection = useAppStore((state) => state.resetSubjectsSelection);
  const [isStagePickerOpen, setIsStagePickerOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    defaultValues: profileSetupDefaults(studentProfile),
    resolver: zodResolver(profileFormSchema),
  });

  const [independent, setIndependent] = useState(Boolean(studentProfile?.independent_curriculum));
  const selectedStageId = watch("education_stage");
  const studentType = watch("student_type");
  const isHealth = studentType !== "school";
  const selectedYear = isHealth ? Number(watch("grade_level")) || undefined : undefined;
  const stageChoices = useMemo(() => schoolStages(stagesQuery.data), [stagesQuery.data]);
  const selectedStage = useMemo(
    () => stagesQuery.data?.find((stage) => stage.id === selectedStageId),
    [selectedStageId, stagesQuery.data],
  );

  const selectStage = (stage: EducationStage) => {
    setValue("education_stage", stage.id, { shouldDirty: true, shouldValidate: true });
    setIsStagePickerOpen(false);
  };

  const changeType = (type: StudentType) => {
    setIndependent(false);
    if (type === studentType) return;
    // Stage and grade belong to the previous type; keep the values only for the type they were chosen for.
    const next = studentTypeTransition(type, studentProfile);
    setValue("student_type", next.student_type, { shouldDirty: true });
    setValue("education_stage", next.education_stage, { shouldDirty: true });
    setValue("grade_level", next.grade_level, { shouldDirty: true });
    setIsStagePickerOpen(false);
  };

  const selectYear = (year: number) => {
    const selection = facultyYearSelection(stagesQuery.data, studentType, year);
    if (!selection) return;
    setValue("education_stage", selection.education_stage, { shouldDirty: true, shouldValidate: true });
    setValue("grade_level", selection.grade_level, { shouldDirty: true, shouldValidate: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    if (independent && !values.independent_curriculum?.trim()) {
      setError("independent_curriculum", { message: ui("أدخل المنهج أو المجال المستقل.") });
      return;
    }
    if (submitting.current || setupMutation.isPending) return;
    if (!stagesQuery.data?.some(stage => stage.id === values.education_stage)) {
      setIsStagePickerOpen(true);
      return;
    }
    setIncomplete(false);
    const generation = getSessionGeneration();
    submitting.current = true;
    try {
      const profile = await setupMutation.mutateAsync(buildProfilePayload(values, independent));
      if (profile.is_setup_completed !== true) {
        submitting.current = false;
        setIncomplete(true);
        return;
      }
    } catch {
      // React Query exposes this failure in setupMutation.error below.
      submitting.current = false;
      return;
    }
    if (generation !== getSessionGeneration() || !navigation.isFocused()) {
      submitting.current = false;
      return;
    }
    resetSubjectsSelection();
    navigation.replace("SubjectsSelection");
  });

  if (stagesQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جارٍ تحميل المراحل الدراسية...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (stagesQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={authFeedback(stagesQuery.error, ui("تعذّر تحميل المراحل. أعد المحاولة."))}
          imageSource={assets.empty.apiError}
          onAction={() => void stagesQuery.refetch()}
          title={ui("فشل تحميل المراحل الدراسية")}
        />
      </AppShell>
    );
  }

  if (!stagesQuery.data || stagesQuery.data.length === 0) {
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <View style={{ flex: 1, justifyContent: "center", gap: spacing.xl }}>
          <AppEmptyState
            description={ui("أعد تحميل القائمة عندما تتوفر المراحل الدراسية.")}
            imageSource={assets.empty.noResults}
            title={ui("لا توجد مراحل دراسية متاحة حاليًا")}
          />
          <AppButton title={ui("إعادة تحميل المراحل")} loading={stagesQuery.isFetching} onPress={() => void stagesQuery.refetch()} />
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        {/* Rasheed introduces this screen only where Rasheed is enabled. In the
            V1 build he is not, so branding the screen with him would advertise a
            character the student cannot reach, and ui("متاح جزئيًا") would be untrue.
            The plain header carries the same instruction without a character. */}
        <SetupSteps step={1} />
        <AppText variant="h2" weight="bold">{ui("اختر مسارك الدراسي")}</AppText>
        <AppText color="text.muted">{ui("لتخصيص المواد والخطط بما يناسب دراستك.")}</AppText>

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppButton
            variant={independent ? "outline" : "secondary"}
            accessibilityState={{ selected: independent }}
            title={independent ? ui("العودة إلى المسار الدراسي") : ui("مناهج / دراسة حرة")}
            onPress={() => {
              if (isHealth) changeType("school");
              setIndependent(!independent);
            }}
          />
          {independent && <AppText color="text.muted">{ui("اختر مرحلة متاحة لعرض موادها. يُحفظ المنهج بشكل مستقل.")}</AppText>}
          {!independent && <StudentTypeFields
            onTypeChange={changeType}
            onYearChange={selectYear}
            stages={stagesQuery.data}
            studentType={studentType}
            studyYear={selectedYear}
            yearError={isHealth ? (errors.education_stage?.message ?? errors.grade_level?.message) : undefined}
          />}

          {isHealth ? null : <Controller
            control={control}
            name="education_stage"
            render={() => (
              <AppSelectField
                testID="academic-stage"
                error={errors.education_stage?.message}
                label={ui("المرحلة الدراسية")}
                leftElement={<AppIcon color="text.secondary" name="school-outline" size={18} />}
                onPress={() => setIsStagePickerOpen((value) => !value)}
                placeholder={ui("اختر المرحلة")}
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
                  <BaraqSelectableCard key={stage.id} onPress={() => selectStage(stage)} selected={isSelected}>
                    <View style={{ gap: spacing.xs }}>
                      <View
                        style={{
                          flexDirection: getDirectionalRow(),
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: spacing.sm,
                        }}
                      >
                        <AppText variant="title" weight="semiBold">
                          {stage.name}
                        </AppText>
                        {isSelected ? <AppIcon color="brand.primary" name="checkmark-circle" size={20} /> : null}
                      </View>
                      {stage.description ? (
                        <AppText color="text.secondary" variant="caption">
                          {stage.description}
                        </AppText>
                      ) : null}
                    </View>
                  </BaraqSelectableCard>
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
                label={ui("الصف الدراسي")}
                leftElement={<AppIcon color="text.secondary" name="layers-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder={ui("مثال: الصف الثاني عشر")}
                required
                value={value}
              />
            )}
          />}

          <Controller
            control={control}
            key={independent ? "curriculum" : "major"}
            name={independent ? "independent_curriculum" : "specialization"}
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors[independent ? "independent_curriculum" : "specialization"]?.message}
                label={independent ? ui("المنهج أو المجال المستقل") : ui("التخصص")} required={independent}
                leftElement={<AppIcon color="text.secondary" name="ribbon-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder={independent ? ui("اسم المنهج أو المجال") : ui("اختياري")}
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
                label={ui("هدفك الدراسي")}
                leftElement={<AppIcon color="text.secondary" name="flag-outline" size={18} />}
                multiline
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder={ui("اختياري")}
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
                inputDirection="ltr"
                returnKeyType="done"
                onSubmitEditing={() => void onSubmit()}
                label={ui("ساعات الدراسة اليومية")}
                leftElement={<AppIcon color="text.secondary" name="time-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder={ui("من 1 إلى 24")}
                value={value ?? ""}
              />
            )}
          />

          {incomplete ? (
            <AppText accessibilityRole="alert" accessibilityLiveRegion="polite" color="semantic.error" variant="bodySmall">{ui("لم يكتمل الملف الدراسي بعد. راجع بيانات المرحلة والصف.")}</AppText>
          ) : null}
          {setupMutation.error ? (
            <AppText accessibilityRole="alert" accessibilityLiveRegion="polite" color="semantic.error" variant="bodySmall">
              {authFeedback(setupMutation.error, ui("تعذّر حفظ الملف الدراسي. راجع البيانات وحاول مجددًا."))}
            </AppText>
          ) : null}

          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="checkmark-circle-outline" size={18} />}
            testID="academic-submit"
            loading={setupMutation.isPending}
            onPress={onSubmit}
            title={ui("التالي · اختيار المواد")}
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
