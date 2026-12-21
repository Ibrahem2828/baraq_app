import { buildCreatePayload, studyPlanCreateSchema } from "./studyPlanCreateForm";

const base = {
  subject: 2,
  title: " خطة الرياضيات ",
  description: "",
  start_date: "2026-12-21",
  end_date: "2026-12-28",
  daily_study_minutes: "45",
  goal: " ",
  difficulty_level: "medium" as const,
  generation_type: "manual" as const,
};

describe("study plan create form", () => {
  it("rejects an end date before the start date", () => {
    const result = studyPlanCreateSchema.safeParse({ ...base, end_date: "2026-12-20" });
    expect(result.success).toBe(false);
  });

  it("builds a trimmed payload and drops empty optionals", () => {
    const parsed = studyPlanCreateSchema.safeParse(base);
    expect(parsed.success).toBe(true);
    const payload = buildCreatePayload(base as never, "project-1");
    expect(payload).toMatchObject({ project: "project-1", title: "خطة الرياضيات", daily_study_minutes: 45 });
    expect(payload.goal).toBeUndefined();
    expect(payload.description).toBeUndefined();
  });
});
