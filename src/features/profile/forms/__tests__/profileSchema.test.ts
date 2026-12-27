import type { EducationStage, StudentProfile } from "../../types";
import {
  buildAccountPayload,
  buildProfilePayload,
  editProfileDefaults,
  editProfileFormSchema,
  facultyYearSelection,
  profileEditDefaults,
  profileFormSchema,
  profileSetupDefaults,
  PROFILE_VALIDATION,
  studentTypeTransition,
  type ProfileFormValues,
} from "../profileSchema";

const schoolValues = (): ProfileFormValues => ({
  student_type: "school",
  education_stage: 4,
  grade_level: "الصف الثالث الثانوي",
  specialization: "علمي",
  study_goal: "الطب",
  daily_study_hours: "3",
});

const facultyValues = (
  studentType: "medicine" | "pharmacy" | "dentistry",
  education_stage: number,
  year: string,
): ProfileFormValues => ({
  student_type: studentType,
  education_stage,
  grade_level: year,
  specialization: "باطنة",
  study_goal: "الامتياز",
  daily_study_hours: "٤",
});

const issuesOf = (input: unknown) => {
  const result = profileFormSchema.safeParse(input);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
};

const stage = (id: number, name: string, faculty: EducationStage["faculty"] = "", study_year: number | null = null): EducationStage => ({
  id,
  name,
  description: "",
  order: id,
  is_active: true,
  faculty,
  study_year,
});

const stages: EducationStage[] = [
  stage(4, "الثانوية"),
  stage(5, "الجامعة"),
  stage(12, "الطب البشري - السنة الثانية", "medicine", 2),
  stage(22, "الصيدلة - السنة الثانية", "pharmacy", 2),
  stage(31, "طب الأسنان - السنة الأولى", "dentistry", 1),
];

describe("profileFormSchema — school students", () => {
  it("accepts a school stage and grade with trimmed details", () => {
    const result = profileFormSchema.safeParse({
      ...schoolValues(),
      grade_level: "  الثالث الثانوي  ",
      specialization: "  علمي  ",
      study_goal: "  الطب  ",
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      student_type: "school",
      education_stage: 4,
      grade_level: "الثالث الثانوي",
      specialization: "علمي",
      study_goal: "الطب",
    });
  });

  it("does not restrict the school grade text to one stage name", () => {
    for (const grade of ["بكالوريا", "الصف السادس الابتدائي", "الصف الثالث المتوسط", "السنة الأولى الجامعية"]) {
      expect(profileFormSchema.safeParse({ ...schoolValues(), grade_level: grade }).success).toBe(true);
    }
  });

  it("reports a missing school stage", () => {
    const issues = issuesOf({ ...schoolValues(), education_stage: undefined });
    expect(issues.education_stage).toBe(PROFILE_VALIDATION.stage);
  });

  it("reports a missing or over-long school grade", () => {
    expect(issuesOf({ ...schoolValues(), grade_level: "   " }).grade_level).toBe(PROFILE_VALIDATION.grade);
    expect(issuesOf({ ...schoolValues(), grade_level: "ا".repeat(51) }).grade_level).toBe(PROFILE_VALIDATION.gradeMax);
  });
});

describe("profileFormSchema — health faculties", () => {
  it.each([
    ["medicine", 12, "2"],
    ["pharmacy", 22, "2"],
    ["dentistry", 31, "1"],
  ] as const)("accepts %s with its study year as grade level", (studentType, educationStage, year) => {
    const result = profileFormSchema.safeParse(facultyValues(studentType, educationStage, year));

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      student_type: studentType,
      education_stage: educationStage,
      grade_level: year,
    });
    expect(buildProfilePayload(result.data!)).toEqual({
      education_stage: educationStage,
      grade_level: year,
      specialization: "باطنة",
      study_goal: "الامتياز",
      daily_study_hours: 4,
    });
  });

  it.each(["medicine", "pharmacy", "dentistry"] as const)("%s requires a study year (stage mapping + year)", (studentType) => {
    const missingBoth = issuesOf({ student_type: studentType, education_stage: undefined, grade_level: "" });
    expect(missingBoth.education_stage).toBe(PROFILE_VALIDATION.studyYear);
    expect(missingBoth.grade_level).toBe(PROFILE_VALIDATION.studyYear);

    expect(issuesOf({ student_type: studentType, education_stage: 12, grade_level: "بكالوريا" }).grade_level).toBe(
      PROFILE_VALIDATION.studyYear,
    );
    expect(issuesOf({ student_type: studentType, education_stage: 12, grade_level: "0" }).grade_level).toBe(
      PROFILE_VALIDATION.studyYear,
    );
  });

  it("does not accept an unknown student type", () => {
    expect(profileFormSchema.safeParse({ ...schoolValues(), student_type: "engineering" }).success).toBe(false);
  });
});

describe("profileFormSchema — shared optional details", () => {
  it("allows empty specialization, goal and hours", () => {
    const result = profileFormSchema.safeParse({
      student_type: "school",
      education_stage: 4,
      grade_level: "بكالوريا",
      specialization: "",
      study_goal: "",
      daily_study_hours: "",
    });
    expect(result.success).toBe(true);
    expect(buildProfilePayload(result.data!)).toEqual({
      education_stage: 4,
      grade_level: "بكالوريا",
      specialization: undefined,
      study_goal: undefined,
      daily_study_hours: undefined,
    });
  });

  it("reports an over-long specialization", () => {
    expect(issuesOf({ ...schoolValues(), specialization: "ا".repeat(101) }).specialization).toBe(
      PROFILE_VALIDATION.specializationMax,
    );
  });

  it.each(["0", "25", "1.5", "-3", "abc", "٢٥"])("rejects invalid daily study hours %s", (hours) => {
    expect(issuesOf({ ...schoolValues(), daily_study_hours: hours }).daily_study_hours).toBe(
      PROFILE_VALIDATION.dailyHours,
    );
  });

  it.each([
    ["1", 1],
    ["24", 24],
    ["٣", 3],
    [" ٢٤ ", 24],
  ])("accepts daily study hours %s and sends them as %d", (hours, expected) => {
    const result = profileFormSchema.safeParse({ ...schoolValues(), daily_study_hours: hours });
    expect(result.success).toBe(true);
    expect(buildProfilePayload(result.data!).daily_study_hours).toBe(expected);
  });
});

describe("buildProfilePayload", () => {
  it("builds the school payload with trimmed values and omits blank optional fields", () => {
    expect(
      buildProfilePayload({
        ...schoolValues(),
        grade_level: "  بكالوريا  ",
        specialization: "   ",
        study_goal: "  حفظ",
        daily_study_hours: "٢",
      }),
    ).toEqual({
      education_stage: 4,
      grade_level: "بكالوريا",
      specialization: undefined,
      study_goal: "حفظ",
      daily_study_hours: 2,
    });
  });
});

describe("edit profile schema and payloads", () => {
  it("extends the shared academic rules with the account fields", () => {
    const valid = editProfileFormSchema.safeParse({
      ...facultyValues("pharmacy", 22, "2"),
      full_name: "  ليان أحمد  ",
      phone_number: "  ",
    });
    expect(valid.success).toBe(true);
    expect(buildAccountPayload(valid.data!)).toEqual({ full_name: "ليان أحمد", phone_number: null });

    const invalid = editProfileFormSchema.safeParse({
      ...facultyValues("pharmacy", 22, "2"),
      full_name: "ا",
      phone_number: "",
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]).toMatchObject({ path: ["full_name"], message: "أدخل الاسم الكامل." });
    }
  });

  it("keeps the faculty study-year rule in the edit schema", () => {
    const result = editProfileFormSchema.safeParse({
      student_type: "medicine",
      education_stage: undefined,
      grade_level: "",
      full_name: "ليان أحمد",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toContain(PROFILE_VALIDATION.studyYear);
    }
  });

  it("sends a non-empty phone number as text", () => {
    expect(buildAccountPayload({ full_name: " ليان ", phone_number: " 0551234567 " })).toEqual({
      full_name: "ليان",
      phone_number: "0551234567",
    });
  });
});

describe("profile form defaults", () => {
  const baseProfile: Partial<StudentProfile> = {
    education_stage: null,
    faculty: "",
    study_year: null,
    grade_level: "",
    specialization: "",
    study_goal: "",
    daily_study_hours: null,
    is_setup_completed: false,
  };

  it("setup defaults start empty for a new student", () => {
    expect(profileSetupDefaults(null)).toEqual({
      student_type: "school",
      education_stage: undefined,
      grade_level: "",
      specialization: "",
      study_goal: "",
      daily_study_hours: "",
    });
  });

  it("setup defaults keep saved type/stage/grade but start optional details fresh", () => {
    expect(
      profileSetupDefaults({
        ...baseProfile,
        faculty: "medicine",
        education_stage: 13,
        grade_level: "3",
        specialization: "قديم",
        study_goal: "قديم",
        daily_study_hours: 5,
      }),
    ).toEqual({
      student_type: "medicine",
      education_stage: 13,
      grade_level: "3",
      specialization: "",
      study_goal: "",
      daily_study_hours: "",
    });
  });

  it("edit defaults prefill every academic field from the saved faculty profile", () => {
    expect(
      profileEditDefaults({
        ...baseProfile,
        faculty: "pharmacy",
        education_stage: 22,
        grade_level: "2",
        specialization: "صيدلة إكلينيكية",
        study_goal: "اجتياز السنة",
        daily_study_hours: 4,
      }),
    ).toEqual({
      student_type: "pharmacy",
      education_stage: 22,
      grade_level: "2",
      specialization: "صيدلة إكلينيكية",
      study_goal: "اجتياز السنة",
      daily_study_hours: "4",
    });
  });

  it("edit defaults fall back to a school form without a profile and include the account fields", () => {
    expect(editProfileDefaults(undefined, { full_name: "ليان", phone_number: null })).toEqual({
      student_type: "school",
      education_stage: 0,
      grade_level: "",
      specialization: "",
      study_goal: "",
      daily_study_hours: "",
      full_name: "ليان",
      phone_number: "",
    });
  });

  it("leaves the daily hours blank when the profile has none", () => {
    expect(profileEditDefaults({ ...baseProfile, education_stage: 5, grade_level: "الجامعة" }).daily_study_hours).toBe("");
  });
});

describe("student type transitions and faculty year mapping", () => {
  const savedMedicine: Pick<StudentProfile, "faculty" | "education_stage" | "grade_level"> = {
    faculty: "medicine",
    education_stage: 12,
    grade_level: "2",
  };

  it("clears stage and grade when switching to a different type", () => {
    expect(studentTypeTransition("pharmacy", savedMedicine)).toEqual({
      student_type: "pharmacy",
      education_stage: 0,
      grade_level: "",
    });
    expect(studentTypeTransition("school", savedMedicine)).toEqual({
      student_type: "school",
      education_stage: 0,
      grade_level: "",
    });
  });

  it("restores the saved stage and grade when returning to the profile's own type", () => {
    expect(studentTypeTransition("medicine", savedMedicine)).toEqual({
      student_type: "medicine",
      education_stage: 12,
      grade_level: "2",
    });
  });

  it("maps each faculty year to its stage id and year text via studentType.ts", () => {
    expect(facultyYearSelection(stages, "medicine", 2)).toEqual({ education_stage: 12, grade_level: "2" });
    expect(facultyYearSelection(stages, "pharmacy", 2)).toEqual({ education_stage: 22, grade_level: "2" });
    expect(facultyYearSelection(stages, "dentistry", 1)).toEqual({ education_stage: 31, grade_level: "1" });
    expect(facultyYearSelection(stages, "medicine", 5)).toBeNull();
    expect(facultyYearSelection(stages, "school", 2)).toBeNull();
    // The mapped selection always satisfies the shared faculty schema.
    const selection = facultyYearSelection(stages, "medicine", 2);
    expect(
      profileFormSchema.safeParse({ student_type: "medicine", ...selection }).success,
    ).toBe(true);
  });
});

test("editing independent curriculum never overwrites a stored specialization", () => {
  const values = { ...schoolValues(), independent_curriculum: " Physics ", specialization: "Medicine" };
  expect(buildProfilePayload(values, true).independent_curriculum).toBe("Physics");
  expect(buildProfilePayload(values, true).specialization).toBeUndefined();
  expect(buildProfilePayload(values, false).independent_curriculum).toBe("");
});
