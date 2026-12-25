import type { EducationStage } from "../../types";
import {
  availableStudentTypes,
  healthProfileSelection,
  isHealthFaculty,
  schoolStages,
  stageForFacultyYear,
  studentTypeOf,
  studyYearOf,
  studyYearsFor,
} from "../studentType";

const stage = (id: number, faculty: EducationStage["faculty"], study_year: number | null): EducationStage => ({
  id,
  name: `s${id}`,
  description: "",
  order: id,
  is_active: true,
  faculty,
  study_year,
});

const stages: EducationStage[] = [
  stage(1, "", null),
  stage(2, "", null),
  stage(10, "medicine", 2),
  stage(11, "medicine", 1),
  stage(20, "pharmacy", 1),
  stage(30, "dentistry", 1),
];

test("school stages exclude faculties and treat a missing faculty as school", () => {
  const legacy = { id: 99, name: "old", description: "", order: 9, is_active: true } as EducationStage;
  expect(schoolStages([...stages, legacy]).map((s) => s.id)).toEqual([1, 2, 99]);
  expect(schoolStages(undefined)).toEqual([]);
});

test("study years are per faculty, ascending, with their stage id", () => {
  expect(studyYearsFor(stages, "medicine")).toEqual([
    { year: 1, stageId: 11 },
    { year: 2, stageId: 10 },
  ]);
  expect(studyYearsFor(stages, "pharmacy")).toEqual([{ year: 1, stageId: 20 }]);
  expect(studyYearsFor(undefined, "dentistry")).toEqual([]);
});

test("faculty + year maps to the stage id and a string grade level", () => {
  expect(stageForFacultyYear(stages, "medicine", 2)?.id).toBe(10);
  expect(healthProfileSelection(stages, "medicine", 2)).toEqual({ education_stage: 10, grade_level: "2" });
  expect(healthProfileSelection(stages, "pharmacy", 1)).toEqual({ education_stage: 20, grade_level: "1" });
  expect(healthProfileSelection(stages, "pharmacy", 5)).toBeNull();
});

test("a faculty is offered only when the server has stages for it", () => {
  expect(availableStudentTypes(stages)).toEqual(["school", "medicine", "pharmacy", "dentistry"]);
  expect(availableStudentTypes([stage(1, "", null)])).toEqual(["school"]);
});

test("profile faculty and year pre-select the form", () => {
  expect(studentTypeOf({ faculty: "pharmacy" })).toBe("pharmacy");
  expect(studentTypeOf({ faculty: "" })).toBe("school");
  expect(studentTypeOf(null)).toBe("school");
  expect(studyYearOf({ faculty: "medicine", study_year: 4 })).toBe(4);
  expect(studyYearOf({ faculty: "", study_year: null })).toBeUndefined();
  expect(isHealthFaculty("medicine")).toBe(true);
  expect(isHealthFaculty("")).toBe(false);
  expect(isHealthFaculty(7)).toBe(false);
});
