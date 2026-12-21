import {
  buildTaskPayload,
  defaultTaskFormValues,
  toIsoDate,
  validateTask,
  type TaskFormValues,
  type TaskScope,
} from "../taskPayload";

const values = (patch: Partial<TaskFormValues> = {}): TaskFormValues => ({ ...defaultTaskFormValues, ...patch });
const scope = (patch: Partial<TaskScope> = {}): TaskScope => ({ sourceIds: [], ...patch });
const today = new Date(2026, 11, 16); // 16 Dec 2026, local

describe("source scope", () => {
  it("sends one chosen source as `source`", () => {
    const payload = buildTaskPayload("fahes", values(), scope({ sourceIds: ["7"] }));
    expect(payload.source).toBe(7);
    expect(payload.source_ids).toBeUndefined();
    expect(payload.collection).toBeUndefined();
  });

  it("sends several chosen sources as `source_ids` without reorganising the library", () => {
    const payload = buildTaskPayload("fahes", values(), scope({ sourceIds: [3, "4", 5] }));
    expect(payload.source_ids).toEqual([3, 4, 5]);
    expect(payload.source).toBeUndefined();
    expect(payload.collection).toBeUndefined();
  });

  it("sends a folder as `collection` and never together with sources", () => {
    const payload = buildTaskPayload("fahes", values(), scope({ collectionId: 9, sourceIds: [1] }));
    expect(payload.collection).toBe(9);
    expect(payload.source).toBeUndefined();
    expect(payload.source_ids).toBeUndefined();
  });

  it("rejects a folder combined with explicit sources before any request", () => {
    expect(validateTask("fahes", values(), scope({ collectionId: 9, sourceIds: [1] })).scope).toBeDefined();
  });

  it("sends the project only when no source or folder supplies one", () => {
    expect(buildTaskPayload("khota", values(), scope({ subjectId: 2, projectPublicId: "p-1" })).project).toBe("p-1");
    expect(buildTaskPayload("khota", values(), scope({ subjectId: 2, sourceIds: [1], projectPublicId: "p-1" })).project).toBeUndefined();
  });
});

describe("Fahes", () => {
  it("needs at least one source or folder", () => {
    expect(validateTask("fahes", values(), scope()).scope).toMatch(/ملفًا/);
    expect(validateTask("fahes", values(), scope({ sourceIds: [1] })).scope).toBeUndefined();
  });

  it("keeps the question count inside the backend range 3..50", () => {
    const check = (count: string) => validateTask("fahes", values({ questionCount: count }), scope({ sourceIds: [1] })).questionCount;
    expect(check("2")).toBeDefined();
    expect(check("3")).toBeUndefined();
    expect(check("50")).toBeUndefined();
    expect(check("51")).toBeDefined();
    expect(check("")).toBeDefined();
    expect(check("1٠")).toBeDefined();
    expect(check("7.5")).toBeDefined();
  });

  it("requires a question type and builds the documented input", () => {
    expect(validateTask("fahes", values({ questionTypes: [] }), scope({ sourceIds: [1] })).questionTypes).toBeDefined();
    const payload = buildTaskPayload(
      "fahes",
      values({ questionCount: " 12 ", questionTypes: ["mcq"], difficulty: "hard", topic: "  قوانين نيوتن ", instructions: "" }),
      scope({ sourceIds: [1] }),
    );
    expect(payload.task_type).toBe("fahes_generate_quiz");
    expect(payload.input).toEqual({
      question_count: 12,
      question_types: ["mcq"],
      difficulty: "hard",
      topic: "قوانين نيوتن",
    });
  });

  it("omits blank optional fields instead of sending empty strings", () => {
    const input = buildTaskPayload("fahes", values(), scope({ sourceIds: [1] })).input as Record<string, unknown>;
    expect(Object.keys(input).sort()).toEqual(["question_count", "question_types"]);
  });
});

describe("Khota", () => {
  it("needs a subject, not necessarily a source", () => {
    expect(validateTask("khota", values(), scope()).subject).toBeDefined();
    expect(validateTask("khota", values(), scope({ subjectId: 4 })).subject).toBeUndefined();
    expect(validateTask("khota", values(), scope({ subjectId: 4 })).scope).toBeUndefined();
  });

  it("builds local dates: a 7-day plan ends 6 days after it starts", () => {
    const input = buildTaskPayload("khota", values({ planDays: 7 }), scope({ subjectId: 4 }), today).input as Record<string, unknown>;
    expect(input.start_date).toBe("2026-12-16");
    expect(input.end_date).toBe("2026-12-22");
  });

  it("crosses a month and year boundary correctly", () => {
    const input = buildTaskPayload("khota", values({ planDays: 30 }), scope({ subjectId: 4 }), new Date(2026, 11, 20)).input as Record<string, unknown>;
    expect(input.end_date).toBe("2027-01-18");
  });

  it("keeps minutes inside the backend ranges", () => {
    const errors = (daily: string, session: string) =>
      validateTask("khota", values({ dailyMinutes: daily, sessionMinutes: session }), scope({ subjectId: 4 }));
    expect(errors("19", "45").dailyMinutes).toBeDefined();
    expect(errors("20", "45").dailyMinutes).toBeUndefined();
    expect(errors("720", "45").dailyMinutes).toBeUndefined();
    expect(errors("721", "45").dailyMinutes).toBeDefined();
    expect(errors("60", "14").sessionMinutes).toBeDefined();
    expect(errors("60", "181").sessionMinutes).toBeDefined();
  });

  it("refuses a plan longer than 180 days", () => {
    expect(validateTask("khota", values({ planDays: 200 }), scope({ subjectId: 4 })).scope).toBeDefined();
  });
});

describe("Rasheed", () => {
  it("needs a subject and allows an empty goal", () => {
    expect(validateTask("rasheed", values(), scope()).subject).toBeDefined();
    const payload = buildTaskPayload("rasheed", values(), scope({ subjectId: 4, projectPublicId: "p-2" }));
    expect(payload).toEqual({ task_type: "rasheed_recommendations", subject: 4, project: "p-2", input: {} });
  });

  it("passes a trimmed goal and enforces the 500-character limit", () => {
    expect((buildTaskPayload("rasheed", values({ learnerGoal: "  أريد رفع درجتي  " }), scope({ subjectId: 4 })).input as Record<string, unknown>).learner_goal).toBe("أريد رفع درجتي");
    expect(validateTask("rasheed", values({ learnerGoal: "ا".repeat(501) }), scope({ subjectId: 4 })).learnerGoal).toBeDefined();
  });
});

describe("toIsoDate", () => {
  it("uses the local calendar day", () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});
