import { buildPayload, quizCreateSchema, toOptionalString } from "./quizCreateForm";

const valid = {
  subject: 3,
  title: "  اختبار الفيزياء ",
  description: "  ",
  topic: "الحركة",
  difficulty_level: "medium" as const,
  quiz_type: "practice" as const,
  generation_type: "ai" as const,
  questions_count: "10",
  time_limit_minutes: "",
  question_types: [] as ("mcq" | "true_false" | "short_answer")[],
};

describe("quiz create form", () => {
  it("accepts a valid form", () => {
    expect(quizCreateSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an out-of-range question count and a non-positive time limit", () => {
    expect(quizCreateSchema.safeParse({ ...valid, questions_count: "51" }).success).toBe(false);
    expect(quizCreateSchema.safeParse({ ...valid, time_limit_minutes: "0" }).success).toBe(false);
  });

  it("trims text and drops empty optionals when building the payload", () => {
    const payload = buildPayload(valid, "project-1");
    expect(payload).toMatchObject({ project: "project-1", title: "اختبار الفيزياء", questions_count: 10 });
    expect(payload.description).toBeUndefined();
    expect(payload.time_limit_minutes).toBeUndefined();
    expect(payload.question_types).toBeUndefined();
    expect(toOptionalString("  x ")).toBe("x");
  });
});
