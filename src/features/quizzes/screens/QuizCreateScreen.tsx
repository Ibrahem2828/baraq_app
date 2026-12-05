import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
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
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import type { UserSubject } from "../../subjects/types";
import { useCreateQuizMutation } from "../api/quizzesQueries";
import type {
  DifficultyLevel,
  GenerationType,
  QuestionType,
  QuizCreateRequest,
  QuizType,
} from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "QuizCreate">;

const quizCreateSchema = z.object({
  subject: z.number({ error: "اختر المادة." }).min(1, "اختر المادة."),
  title: z.string().trim().min(2, "أدخل عنوان الاختبار."),
  description: z.string().trim().optional(),
  topic: z.string().trim().optional(),
  difficulty_level: z.enum(["easy", "medium", "hard"], {
    error: "اختر مستوى الصعوبة.",
  }),
  quiz_type: z.enum(["practice", "exam", "quick"], {
    error: "اختر نوع الاختبار.",
  }),
  generation_type: z.enum(["manual", "ai"], {
    error: "اختر نوع الإنشاء.",
  }),
  questions_count: z
    .string()
    .trim()
    .refine((value) => {
      const count = Number(value);
      return Number.isInteger(count) && count >= 1 && count <= 50;
    }, "عدد الأسئلة يجب أن يكون بين 1 و50."),
  time_limit_minutes: z
    .string()
    .trim()
    .optional()
    .refine((value) => {
      if (!value) {
        return true;
      }

      const minutes = Number(value);
      return Number.isInteger(minutes) && minutes > 0;
    }, "أدخل وقتًا صحيحًا أكبر من صفر أو اتركه فارغًا."),
  question_types: z.array(z.enum(["mcq", "true_false", "short_answer"])).optional(),
});

type QuizCreateFormValues = z.infer<typeof quizCreateSchema>;

const difficultyOptions: { label: string; value: DifficultyLevel }[] = [
  { label: "سهل", value: "easy" },
  { label: "متوسط", value: "medium" },
  { label: "صعب", value: "hard" },
];

const quizTypeOptions: { label: string; value: QuizType }[] = [
  { label: "تدريب", value: "practice" },
  { label: "اختبار", value: "exam" },
  { label: "سريع", value: "quick" },
];

const generationOptions: { label: string; value: GenerationType }[] = [
  { label: "يدوي", value: "manual" },
  { label: "ذكاء اصطناعي", value: "ai" },
];

const questionTypeOptions: { label: string; value: QuestionType }[] = [
  { label: "اختيارات", value: "mcq" },
  { label: "صح / خطأ", value: "true_false" },
  { label: "إجابة قصيرة", value: "short_answer" },
];

const toOptionalString = (value?: string) => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

const buildPayload = (values: QuizCreateFormValues): QuizCreateRequest => ({
  subject: values.subject,
  title: values.title.trim(),
  description: toOptionalString(values.description),
  topic: toOptionalString(values.topic),
  difficulty_level: values.difficulty_level,
  quiz_type: values.quiz_type,
  generation_type: values.generation_type,
  questions_count: Number(values.questions_count),
  time_limit_minutes: values.time_limit_minutes ? Number(values.time_limit_minutes) : undefined,
  question_types: values.question_types?.length ? values.question_types : undefined,
});

const getSubjectLabel = (userSubject?: UserSubject) =>
  userSubject
    ? `${userSubject.subject.name}${userSubject.subject.grade_level ? ` - ${userSubject.subject.grade_level}` : ""}`
    : undefined;

export const QuizCreateScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createQuizMutation = useCreateQuizMutation();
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
  const selectedGenerationType = watch("generation_type");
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
      const quiz = await createQuizMutation.mutateAsync(buildPayload(values));
      navigation.replace("QuizDetails", { quizId: quiz.id });
    } catch {
      // Mutation error is rendered below.
    }
  });

  if (userSubjectsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل المواد..." size="large" style={{ flex: 1 }} />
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
          title="فشل تحميل المواد"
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
            description="اختر مادة أولًا لإنشاء اختبار."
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
          accentColor={colors.characters.fahes}
          description="حدّد المادة ونوع الاختبار وعدد الأسئلة ثم دع فاحص يبني النسخة الأولى."
          imageSource={assets.characters.fahes.quiz}
          name="فاحص"
          role="الاختبارات والمراجعة"
          statusLabel="متاح"
          title="إنشاء اختبار"
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <BaraqSectionHeader showThread={false} title="بيانات الاختبار" />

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
                    onPress={() => {
                      setValue("subject", userSubject.subject.id, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      setIsSubjectPickerOpen(false);
                    }}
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
                    <View style={{ flex: 1, gap: spacing.xs }}>
                      <AppText variant="title" weight="semiBold">
                        {userSubject.subject.name}
                      </AppText>
                      <AppText color="text.secondary" variant="caption">
                        {userSubject.subject.education_stage_name}
                        {userSubject.subject.grade_level ? ` - ${userSubject.subject.grade_level}` : ""}
                      </AppText>
                    </View>
                    {isSelected ? (
                      <AppIcon color="brand.primary" name="checkmark-circle" size={20} />
                    ) : null}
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
                label="عنوان الاختبار"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="مثال: مراجعة قوانين نيوتن"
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
            name="topic"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.topic?.message}
                label="الموضوع"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="اختياري"
                value={value ?? ""}
              />
            )}
          />

          <Controller
            control={control}
            name="questions_count"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.questions_count?.message}
                keyboardType="number-pad"
                label="عدد الأسئلة"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="5"
                required
                value={value}
              />
            )}
          />

          <Controller
            control={control}
            name="time_limit_minutes"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.time_limit_minutes?.message}
                keyboardType="number-pad"
                label="الوقت بالدقائق"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="اختياري"
                value={value ?? ""}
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
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              نوع الاختبار
            </AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {quizTypeOptions.map((option) => (
                <AppChip
                  key={option.value}
                  label={option.label}
                  onPress={() =>
                    setValue("quiz_type", option.value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  selected={selectedQuizType === option.value}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              نوع الإنشاء
            </AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {generationOptions.map((option) => (
                <AppChip
                  key={option.value}
                  label={option.label}
                  onPress={() =>
                    setValue("generation_type", option.value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  selected={selectedGenerationType === option.value}
                />
              ))}
            </View>
            <AppText color="text.muted" variant="caption">
              نوع الإنشاء يعتمد فقط على ما يتيحه الباك الحالي لهذا الحساب.
            </AppText>
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              أنواع الأسئلة
            </AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {questionTypeOptions.map((option) => (
                <AppChip
                  key={option.value}
                  label={option.label}
                  onPress={() => toggleQuestionType(option.value)}
                  selected={selectedQuestionTypes.includes(option.value)}
                />
              ))}
            </View>
          </View>

          {createQuizMutation.error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {createQuizMutation.error.message || "فشل إنشاء الاختبار"}
            </AppText>
          ) : null}

          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="sparkles-outline" size={18} />}
            loading={createQuizMutation.isPending}
            onPress={onSubmit}
            title="إنشاء الاختبار"
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
