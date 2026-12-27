import { z } from "zod";

import { asciiDigits, validStudyHours } from "../../auth/authFeedback";
import type { EducationStage, StudentProfile, StudentProfileRequest } from "../types";
import { healthProfileSelection, studentTypeOf, type StudentType } from "../utils/studentType";

/** Validation messages shared by the setup and edit profile forms. */
export const PROFILE_VALIDATION = {
  stage: "اختر المرحلة الدراسية.",
  studyYear: "اختر السنة الدراسية.",
  grade: "أدخل الصف الدراسي.",
  gradeMax: "الحد الأقصى 50 حرفًا.",
  specializationMax: "الحد الأقصى 100 حرف.",
  dailyHours: "أدخل عدد ساعات بين 1 و24.",
} as const;

// Optional academic details collected for every student type.
const academicDetailsShape = {
  independent_curriculum: z.string().trim().max(100, PROFILE_VALIDATION.specializationMax).optional(),
  specialization: z.string().trim().max(100, PROFILE_VALIDATION.specializationMax).optional(),
  study_goal: z.string().trim().optional(),
  daily_study_hours: z
    .string()
    .trim()
    .optional()
    .refine(validStudyHours, PROFILE_VALIDATION.dailyHours),
};

// School student: an education-stage id from the API plus the grade text.
const schoolProfileSchema = z.object({
  student_type: z.literal("school"),
  education_stage: z.number({ error: PROFILE_VALIDATION.stage }).min(1, PROFILE_VALIDATION.stage),
  grade_level: z.string().trim().min(1, PROFILE_VALIDATION.grade).max(50, PROFILE_VALIDATION.gradeMax),
  ...academicDetailsShape,
});

// Health-faculty student: picks a study year instead of a stage/grade. The year is stored as
// grade_level ("2") and mapped to the faculty's stage id in education_stage through
// healthProfileSelection()/studentType.ts.
const facultyProfileSchema = z.object({
  student_type: z.enum(["medicine", "pharmacy", "dentistry"]),
  education_stage: z.number({ error: PROFILE_VALIDATION.studyYear }).min(1, PROFILE_VALIDATION.studyYear),
  grade_level: z.string().trim().regex(/^[1-9]\d*$/, PROFILE_VALIDATION.studyYear),
  ...academicDetailsShape,
});

/** One schema for both profile forms: school (stage + grade) or a health faculty (mapped stage + study year). */
export const profileFormSchema = z.discriminatedUnion("student_type", [
  schoolProfileSchema,
  facultyProfileSchema,
]);

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

// Account fields edited next to the academic profile on EditProfileScreen.
const accountDetailsShape = {
  full_name: z.string().trim().min(2, "أدخل الاسم الكامل."),
  phone_number: z.string().trim().optional(),
};

/** EditProfileScreen schema: the shared academic rules plus the account fields saved with them. */
export const editProfileFormSchema = z.discriminatedUnion("student_type", [
  schoolProfileSchema.extend(accountDetailsShape),
  facultyProfileSchema.extend(accountDetailsShape),
]);

export type EditProfileFormValues = z.infer<typeof editProfileFormSchema>;

/** The academic part of a saved profile that seeds either form. */
export type ProfileDefaultsSource = Pick<
  StudentProfile,
  "independent_curriculum" | "faculty" | "education_stage" | "grade_level" | "specialization" | "study_goal" | "daily_study_hours"
>;

const toOptionalString = (value?: string): string | undefined => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

/** Student-profile payload shared by setup and edit (the edit screen saves account fields separately). */
export const buildProfilePayload = (values: ProfileFormValues, independent = Boolean(values.independent_curriculum?.trim())): StudentProfileRequest => {
  const dailyHours = values.daily_study_hours ? Number(asciiDigits(values.daily_study_hours)) : undefined;

  return {
    education_stage: values.education_stage,
    grade_level: values.grade_level.trim(),
    independent_curriculum: independent ? values.independent_curriculum?.trim() : values.independent_curriculum == null ? undefined : "",
    specialization: independent ? undefined : toOptionalString(values.specialization),
    study_goal: toOptionalString(values.study_goal),
    daily_study_hours: dailyHours,
  };
};

/**
 * Initial form values for ProfileSetupScreen: student type, stage and grade follow the saved
 * profile, while the optional details start empty and are typed fresh.
 */
export const profileSetupDefaults = (profile?: ProfileDefaultsSource | null): ProfileFormValues => ({
  student_type: studentTypeOf(profile),
  // May legitimately stay missing until the student picks a stage; validation rejects it on submit.
  education_stage: (profile?.education_stage ?? undefined) as number,
  grade_level: profile?.grade_level ?? "",
  independent_curriculum: profile?.independent_curriculum,
  specialization: "",
  study_goal: "",
  daily_study_hours: "",
});

/** Account fields payload for EditProfileScreen (phone_number: null clears it on the server). */
export const buildAccountPayload = (
  values: Pick<EditProfileFormValues, "full_name" | "phone_number">,
) => ({
  full_name: values.full_name.trim(),
  phone_number: toOptionalString(values.phone_number) ?? null,
});

/** Initial form values for EditProfileScreen: every academic field is prefilled from the server. */
export const profileEditDefaults = (profile?: ProfileDefaultsSource | null): ProfileFormValues => ({
  student_type: studentTypeOf(profile),
  education_stage: profile?.education_stage ?? 0,
  grade_level: profile?.grade_level ?? "",
  independent_curriculum: profile?.independent_curriculum,
  specialization: profile?.specialization ?? "",
  study_goal: profile?.study_goal ?? "",
  daily_study_hours: profile?.daily_study_hours ? String(profile.daily_study_hours) : "",
});

/** Initial EditProfileScreen values: academic fields from the profile, account fields from the user. */
export const editProfileDefaults = (
  profile: ProfileDefaultsSource | null | undefined,
  user?: { full_name?: string | null; phone_number?: string | null } | null,
): EditProfileFormValues => ({
  ...profileEditDefaults(profile),
  full_name: user?.full_name ?? "",
  phone_number: user?.phone_number ?? "",
});

/**
 * Values changed by the student-type switch: stage and grade belong to the previous type, so they
 * are restored only when returning to the profile's saved type and cleared otherwise.
 */
export const studentTypeTransition = (
  nextType: StudentType,
  profile?: Pick<StudentProfile, "independent_curriculum" | "faculty" | "education_stage" | "grade_level"> | null,
): Pick<ProfileFormValues, "student_type" | "education_stage" | "grade_level"> => {
  const keep = nextType === studentTypeOf(profile);
  return {
    student_type: nextType,
    // 0 = "no stage chosen yet". Not undefined: watch() would fall back to the saved default stage.
    education_stage: keep ? (profile?.education_stage ?? 0) : 0,
    grade_level: keep ? (profile?.grade_level ?? "") : "",
  };
};

/** Values set when a faculty student picks a study year: the year's stage id plus the year text. */
export const facultyYearSelection = (
  stages: readonly EducationStage[] | undefined,
  studentType: StudentType,
  year: number,
): Pick<ProfileFormValues, "education_stage" | "grade_level"> | null => {
  if (studentType === "school") {
    return null;
  }
  return healthProfileSelection(stages, studentType, year);
};
