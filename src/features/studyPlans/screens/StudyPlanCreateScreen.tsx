import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import dayjs from "dayjs";
import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, View } from "react-native";
import { z } from "zod";

import { assets } from "../../../assets/assets";
import { AppSelectField, AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { formatApiDate, formatDisplayDate, isValidApiDate } from "../../../utils/dates";
import { normalizeDigits } from "../../../utils/digits";
import { useEnsureProjectMutation } from "../../projects/api/projectsQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import type { UserSubject } from "../../subjects/types";
import { useCreateStudyPlanMutation } from "../api/studyPlansQueries";
import type { DifficultyLevel, StudyPlanCreateRequest } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "StudyPlanCreate">;

const studyPlanCreateSchema = z
  .object({
    subject: z.number({ error: "اختر المادة." }).min(1, "اختر المادة."),
    title: z.string().trim().min(2, "أدخل عنوان الخطة."),
    description: z.string().trim().optional(),
    start_date: z
      .string()
      .trim()
      .refine(isValidApiDate, "أدخل تاريخ البداية بصيغة YYYY-MM-DD."),
    end_date: z
      .string()
      .trim()
      .refine(isValidApiDate, "أدخل تاريخ النهاية بصيغة YYYY-MM-DD."),
    daily_study_minutes: z
      .string()
      .trim()
      .refine((value) => {
        const minutes = Number(value);
        return Number.isInteger(minutes) && minutes >= 15 && minutes <= 600;
      }, "أدخل مدة يومية بين 15 و600 دقيقة."),
    goal: z.string().trim().optional(),
    difficulty_level: z.enum(["easy", "medium", "hard"], {
      error: "اختر مستوى الصعوبة.",
    }),
    generation_type: z.enum(["manual", "ai"], {
      error: "اختر نوع إنشاء الخطة.",
    }),
  })
  .refine(
    (values) =>
      !isValidApiDate(values.start_date) ||
      !isValidApiDate(values.end_date) ||
      values.end_date >= values.start_date,
    {
      message: "تاريخ النهاية يجب أن يكون بعد تاريخ البداية أو مساويًا له.",
      path: ["end_date"],
    },
  );

type StudyPlanCreateFormValues = z.infer<typeof studyPlanCreateSchema>;

const difficultyOptions: { label: string; value: DifficultyLevel; icon: React.ComponentProps<typeof AppIcon>["name"] }[] = [
  { label: "سهل", value: "easy", icon: "leaf-outline" },
  { label: "متوسط", value: "medium", icon: "speedometer-outline" },
  { label: "صعب", value: "hard", icon: "flash-outline" },
];

const toOptionalString = (value?: string) => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

const buildCreatePayload = (values: StudyPlanCreateFormValues, project: string): StudyPlanCreateRequest => ({
  project,
  title: values.title.trim(),
  description: toOptionalString(values.description),
  subject: values.subject,
  start_date: values.start_date.trim(),
  end_date: values.end_date.trim(),
  daily_study_minutes: Number(values.daily_study_minutes),
  goal: toOptionalString(values.goal),
  difficulty_level: values.difficulty_level,
  generation_type: values.generation_type,
});

const getSubjectLabel = (userSubject?: UserSubject) =>
  userSubject
    ? `${userSubject.subject.name}${userSubject.subject.grade_level ? ` - ${userSubject.subject.grade_level}` : ""}`
    : undefined;

// Typing two dates is the slow part of this form; most plans are one of these.
const durationShortcuts = [
  { label: "أسبوع", days: 7 },
  { label: "أسبوعان", days: 14 },
  { label: "شهر", days: 30 },
];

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
        <AppLoading label="جاري تحميل موادك المختارة..." size="large" style={{ flex: 1 }} />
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
          title="فشل تحميل المواد المختارة"
        />
      </AppShell>
    );
  }

  if (userSubjects.length === 0) {
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <View style={{ gap: spacing.md, flex: 1, justifyContent: "center" }}>
          <AppEmptyState
            actionLabel="اختيار المواد"
            description="اختر مادة أولًا لإنشاء خطة دراسية."
            imageSource={assets.empty.subjects}
            onAction={() => navigation.navigate("SubjectsSelection")}
            title="لا توجد مواد مختارة"
          />
          <AppButton fullWidth onPress={() => navigation.goBack()} title="العودة" variant="secondary" />
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.khota}
          description="ابنِ خطة واضحة لمادة واحدة، مع مدة يومية ومستوى صعوبة مناسب."
          imageSource={assets.characters.khota.pointing}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          title="إنشاء خطة دراسية"
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="subject"
            render={() => (
              <AppSelectField
                error={errors.subject?.message}
                label="المادة"
                onPress={() => setIsSubjectPickerOpen((value) => !value)}
                placeholder="اختر المادة"
                required
                value={getSubjectLabel(selectedUserSubject)}
              />
            )}
          />

          {isSubjectPickerOpen ? (
            <View style={{ gap: spacing.sm }}>
              {userSubjects.map((userSubject) => {
                const isSelected = userSubject.subject.id === selectedSubjectId;

                return (
                  <Pressable
                    accessibilityRole="button"
                    key={userSubject.id}
                    onPress={() => selectSubject(userSubject)}
                    style={({ pressed }) => [
                      {
                        flexDirection: getDirectionalRow(),
                        alignItems: "center",
                        gap: spacing.sm,
                        borderRadius: radius.lg,
                        borderWidth: 1,
                        borderColor: isSelected ? colors.brand.primary : colors.surface.border,
                        backgroundColor: colors.surface.card,
                        padding: spacing.lg,
                        opacity: pressed ? 0.9 : 1,
                      },
                    ]}
                  >
                    <AppIcon
                      color={isSelected ? "brand.primary" : "text.muted"}
                      name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                      size={20}
                    />
                    <View style={{ flex: 1, gap: spacing.xs }}>
                      <AppText variant="title" weight="semiBold">
                        {userSubject.subject.name}
                      </AppText>
                      <AppText color="text.secondary" variant="caption">
                        {userSubject.subject.education_stage_name}
                        {userSubject.subject.grade_level ? ` - ${userSubject.subject.grade_level}` : ""}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <Controller
            control={control}
            name="title"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.title?.message}
                label="عنوان الخطة"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="مثال: مراجعة الرياضيات قبل الاختبار"
                required
                value={value}
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.description?.message}
                label="الوصف"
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
            name="goal"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.goal?.message}
                label="الهدف"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="اختياري"
                value={value ?? ""}
              />
            )}
          />

          <View style={{ gap: spacing.md }}>
            <Controller
              control={control}
              name="start_date"
              render={({ field: { onBlur, onChange, value } }) => (
                <AppTextInput
                  error={errors.start_date?.message}
                  helperText={isValidApiDate(value) ? formatDisplayDate(value) : "الصيغة: 2026-12-20"}
                  label="تاريخ البداية"
                  onBlur={onBlur}
                  onChangeText={(text) => onChange(normalizeDigits(text))}
                  placeholder="YYYY-MM-DD"
                  required
                  value={value}
                />
              )}
            />
            <Controller
              control={control}
              name="end_date"
              render={({ field: { onBlur, onChange, value } }) => (
                <AppTextInput
                  error={errors.end_date?.message}
                  helperText={isValidApiDate(value) ? formatDisplayDate(value) : "الصيغة: 2026-12-20"}
                  label="تاريخ النهاية"
                  onBlur={onBlur}
                  onChangeText={(text) => onChange(normalizeDigits(text))}
                  placeholder="YYYY-MM-DD"
                  required
                  value={value}
                />
              )}
            />
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {durationShortcuts.map((shortcut) => (
                <AppChip
                  key={shortcut.days}
                  label={shortcut.label}
                  onPress={() => {
                    const start = watch("start_date");
                    if (isValidApiDate(start)) {
                      setValue("end_date", formatApiDate(dayjs(start).add(shortcut.days, "day")), {
                        shouldValidate: true,
                      });
                    }
                  }}
                />
              ))}
            </View>
          </View>

          <Controller
            control={control}
            name="daily_study_minutes"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.daily_study_minutes?.message}
                keyboardType="number-pad"
                label="الدراسة اليومية بالدقائق"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="60"
                required
                value={value}
              />
            )}
          />

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              مستوى الصعوبة
            </AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {difficultyOptions.map((option) => (
                <AppChip
                  key={option.value}
                  label={option.label}
                  leftIcon={
                    <AppIcon
                      color={selectedDifficulty === option.value ? "brand.primary" : "text.secondary"}
                      name={option.icon}
                      size={14}
                    />
                  }
                  onPress={() =>
                    setValue("difficulty_level", option.value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  selected={selectedDifficulty === option.value}
                />
              ))}
            </View>
            {errors.difficulty_level?.message ? (
              <AppText color="semantic.error" variant="caption">
                {errors.difficulty_level.message}
              </AppText>
            ) : null}
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText color="text.secondary" variant="bodySmall">
              هذا النموذج للإنشاء اليدوي. لإنشاء خطة تلقائيًا من ملفاتك استخدم الذكاء الاصطناعي.
            </AppText>
            <AppButton
              fullWidth
              onPress={() => navigation.replace("AITaskForm", { character: "khota" })}
              title="إنشاء خطة بالذكاء الاصطناعي"
              variant="secondary"
            />
          </View>

          {ensureProject.error || createMutation.error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {(ensureProject.error ?? createMutation.error)?.message || "فشل إنشاء الخطة"}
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
            title="إنشاء الخطة"
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
