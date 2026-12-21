import { z } from "zod";

import type { UserSubject } from "../../subjects/types";
import type { DifficultyLevel, QuestionType, QuizCreateRequest, QuizType } from "../types";

export const quizCreateSchema = z.object({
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

export type QuizCreateFormValues = z.infer<typeof quizCreateSchema>;

export const difficultyOptions: { label: string; value: DifficultyLevel }[] = [
  { label: "سهل", value: "easy" },
  { label: "متوسط", value: "medium" },
  { label: "صعب", value: "hard" },
];

export const quizTypeOptions: { label: string; value: QuizType }[] = [
  { label: "تدريب", value: "practice" },
  { label: "اختبار", value: "exam" },
  { label: "سريع", value: "quick" },
];

export const questionTypeOptions: { label: string; value: QuestionType }[] = [
  { label: "اختيارات", value: "mcq" },
  { label: "صح / خطأ", value: "true_false" },
  { label: "إجابة قصيرة", value: "short_answer" },
];

export const toOptionalString = (value?: string) => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

export const buildPayload = (values: QuizCreateFormValues, project: string): QuizCreateRequest => ({
  project,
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

export const getSubjectLabel = (userSubject?: UserSubject) =>
  userSubject
    ? `${userSubject.subject.name}${userSubject.subject.grade_level ? ` - ${userSubject.subject.grade_level}` : ""}`
    : undefined;
