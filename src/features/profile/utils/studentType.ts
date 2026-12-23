import type { EducationStage, Faculty, HealthFaculty, StudentProfile } from "../types";

/** The student type the form edits: school keeps stage + grade, a faculty uses a study year. */
export type StudentType = "school" | HealthFaculty;

export const HEALTH_FACULTIES: readonly HealthFaculty[] = ["medicine", "pharmacy", "dentistry"];

export const STUDENT_TYPE_LABELS: Record<StudentType, string> = {
  school: "مدرسي",
  medicine: "الطب البشري",
  pharmacy: "الصيدلة",
  dentistry: "طب الأسنان",
};

const YEAR_LABELS = ["الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة"];

export const studyYearLabel = (year: number): string =>
  `السنة ${YEAR_LABELS[year - 1] ?? String(year)}`;

export const isHealthFaculty = (value: unknown): value is HealthFaculty =>
  typeof value === "string" && (HEALTH_FACULTIES as readonly string[]).includes(value);

/** Faculty of a stage; a stage from an older backend has none and counts as school. */
const stageFaculty = (stage: EducationStage): Faculty => stage.faculty ?? "";

export const schoolStages = (stages: readonly EducationStage[] | undefined): EducationStage[] =>
  (stages ?? []).filter((stage) => stageFaculty(stage) === "");

export type StudyYearOption = { year: number; stageId: number };

/** Selectable study years of a faculty, ascending, one stage per year. */
export const studyYearsFor = (
  stages: readonly EducationStage[] | undefined,
  faculty: HealthFaculty,
): StudyYearOption[] => {
  const byYear = new Map<number, number>();
  for (const stage of stages ?? []) {
    if (stageFaculty(stage) !== faculty || typeof stage.study_year !== "number") continue;
    if (!byYear.has(stage.study_year)) byYear.set(stage.study_year, stage.id);
  }
  return [...byYear.entries()].map(([year, stageId]) => ({ year, stageId })).sort((a, b) => a.year - b.year);
};

export const stageForFacultyYear = (
  stages: readonly EducationStage[] | undefined,
  faculty: HealthFaculty,
  year: number,
): EducationStage | undefined =>
  (stages ?? []).find((stage) => stageFaculty(stage) === faculty && stage.study_year === year);

/** The education_stage + grade_level a health student submits for a faculty and year. */
export const healthProfileSelection = (
  stages: readonly EducationStage[] | undefined,
  faculty: HealthFaculty,
  year: number,
): { education_stage: number; grade_level: string } | null => {
  const stage = stageForFacultyYear(stages, faculty, year);
  return stage ? { education_stage: stage.id, grade_level: String(year) } : null;
};

/** Student types that can be offered: school always, a faculty only when the server has stages for it. */
export const availableStudentTypes = (stages: readonly EducationStage[] | undefined): StudentType[] => [
  "school",
  ...HEALTH_FACULTIES.filter((faculty) => studyYearsFor(stages, faculty).length > 0),
];

export const studentTypeOf = (profile: Pick<StudentProfile, "faculty"> | null | undefined): StudentType =>
  isHealthFaculty(profile?.faculty) ? profile.faculty : "school";

export const studyYearOf = (profile: Pick<StudentProfile, "faculty" | "study_year"> | null | undefined): number | undefined =>
  isHealthFaculty(profile?.faculty) && typeof profile?.study_year === "number" ? profile.study_year : undefined;
