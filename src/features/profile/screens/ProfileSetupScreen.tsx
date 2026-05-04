import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";
import { z } from "zod";

import { assets } from "../../../assets/assets";
import { AppSelectField, AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import {
  useEducationStagesQuery,
  useSetupStudentProfileMutation,
} from "../api/profileQueries";
import type { EducationStage, StudentProfileRequest } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "ProfileSetup">;

const profileSetupSchema = z.object({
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

      const numberValue = Number(value);
      return Number.isInteger(numberValue) && numberValue >= 1 && numberValue <= 24;
    }, "أدخل عدد ساعات بين 1 و24."),
});

type ProfileSetupFormValues = z.infer<typeof profileSetupSchema>;

const toOptionalString = (value?: string): string | undefined => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

const buildProfilePayload = (values: ProfileSetupFormValues): StudentProfileRequest => {
  const dailyHours = values.daily_study_hours ? Number(values.daily_study_hours) : undefined;

  return {
    education_stage: values.education_stage,
    grade_level: values.grade_level.trim(),
    specialization: toOptionalString(values.specialization),
    study_goal: toOptionalString(values.study_goal),
    daily_study_hours: dailyHours,
  };
};

export const ProfileSetupScreen = ({ navigation }: Props) => {
  const stagesQuery = useEducationStagesQuery();
  const setupMutation = useSetupStudentProfileMutation();
  const resetSubjectsSelection = useAppStore((state) => state.resetSubjectsSelection);
  const [isStagePickerOpen, setIsStagePickerOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileSetupFormValues>({
    defaultValues: {
      education_stage: undefined,
      grade_level: "",
      specialization: "",
      study_goal: "",
      daily_study_hours: "",
    },
    resolver: zodResolver(profileSetupSchema),
  });

  const selectedStageId = watch("education_stage");
  const selectedStage = useMemo(
    () => stagesQuery.data?.find((stage) => stage.id === selectedStageId),
    [selectedStageId, stagesQuery.data],
  );

  const selectStage = (stage: EducationStage) => {
    setValue("education_stage", stage.id, { shouldDirty: true, shouldValidate: true });
    setIsStagePickerOpen(false);
  };

  const onSubmit = handleSubmit(async (values) => {
    await setupMutation.mutateAsync(buildProfilePayload(values));
    resetSubjectsSelection();
    navigation.replace("SubjectsSelection");
  });

  if (stagesQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل المراحل الدراسية..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (stagesQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={stagesQuery.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void stagesQuery.refetch()}
          title="فشل تحميل المراحل الدراسية"
        />
      </AppShell>
    );
  }

  if (!stagesQuery.data || stagesQuery.data.length === 0) {
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <View style={{ flex: 1, justifyContent: "center", gap: spacing.xl }}>
          <AppEmptyState
            description="يمكنك التخطي الآن والعودة لاحقًا عندما تتوفر المراحل الدراسية."
            imageSource={assets.empty.noResults}
            title="لا توجد مراحل دراسية متاحة حاليًا"
          />
          <AppButton fullWidth onPress={() => navigation.navigate("Home")} title="تخطي الآن" variant="secondary" />
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#1FA463"
          description="يمكنك إكمال ملفك الدراسي لتحصل على خطط واختبارات أدق، ويمكنك العودة إليه لاحقًا."
          imageSource={assets.characters.rasheed.success}
          name="رشيد"
          role="الإرشاد وتحسين التجربة"
          statusLabel="متاح جزئيًا"
          title="إعداد الملف الدراسي"
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="education_stage"
            render={() => (
              <AppSelectField
                error={errors.education_stage?.message}
                label="المرحلة الدراسية"
                onPress={() => setIsStagePickerOpen((value) => !value)}
                placeholder="اختر المرحلة"
                required
                value={selectedStage?.name}
              />
            )}
          />

          {isStagePickerOpen ? (
            <View style={{ gap: spacing.sm }}>
              {stagesQuery.data.map((stage) => (
                <AppCard
                  key={stage.id}
                  onPress={() => selectStage(stage)}
                  style={{ gap: spacing.xs }}
                  variant={stage.id === selectedStageId ? "outline" : "default"}
                >
                  <AppText variant="title" weight="semiBold">
                    {stage.name}
                  </AppText>
                  {stage.description ? (
                    <AppText color="text.secondary" variant="caption">
                      {stage.description}
                    </AppText>
                  ) : null}
                </AppCard>
              ))}
            </View>
          ) : null}

          <Controller
            control={control}
            name="grade_level"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.grade_level?.message}
                label="الصف الدراسي"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="مثال: Grade 12"
                required
                value={value}
              />
            )}
          />

          <Controller
            control={control}
            name="specialization"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.specialization?.message}
                label="التخصص"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="اختياري"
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
                label="هدفك الدراسي"
                multiline
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="اختياري"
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
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="من 1 إلى 24"
                value={value ?? ""}
              />
            )}
          />

          {setupMutation.error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {setupMutation.error.message || "فشل حفظ الملف الدراسي."}
            </AppText>
          ) : null}

          <AppButton
            fullWidth
            loading={setupMutation.isPending}
            onPress={onSubmit}
            title="حفظ ومتابعة"
          />
          <AppButton fullWidth onPress={() => navigation.navigate("Home")} title="تخطي الآن" variant="ghost" />
        </AppCard>
      </View>
    </AppShell>
  );
};
