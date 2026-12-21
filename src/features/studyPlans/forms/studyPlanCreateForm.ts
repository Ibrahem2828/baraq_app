import { z } from "zod";
import { isValidApiDate } from "../../../utils/dates";
import type { UserSubject } from "../../subjects/types";
import type { StudyPlanCreateRequest } from "../types";

export const studyPlanCreateSchema = z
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

export type StudyPlanCreateFormValues = z.infer<typeof studyPlanCreateSchema>;

export const toOptionalString = (value?: string) => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

export const buildCreatePayload = (values: StudyPlanCreateFormValues, project: string): StudyPlanCreateRequest => ({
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

export const getSubjectLabel = (userSubject?: UserSubject) =>
  userSubject
    ? `${userSubject.subject.name}${userSubject.subject.grade_level ? ` - ${userSubject.subject.grade_level}` : ""}`
    : undefined;
