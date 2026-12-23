import {
  MAX_RATING_COMMENT,
  MAX_RATING_REASONS,
  buildFeedbackPayload,
  editorStateFromFeedback,
  isLowRating,
  ratingCommentLabel,
  ratingKindForResultType,
  ratingTitle,
  reasonsFor,
  toggleReason,
} from "../rating";
import { matchesResultJob } from "../../hooks/useResultJobId";
import type { AIJobFeedbackRecord } from "../../types";

const saved = (overrides: Partial<AIJobFeedbackRecord> = {}): AIJobFeedbackRecord => ({
  id: 1,
  rating: 4,
  is_helpful: true,
  feedback_type: "general",
  reason_codes: [],
  comment: "",
  created_at: "2026-12-24T00:00:00Z",
  updated_at: "2026-12-24T00:00:00Z",
  ...overrides,
});

describe("result rating payload mapping", () => {
  it("maps a high rating to helpful with no reasons and keeps a trimmed comment", () => {
    const payload = buildFeedbackPayload(5, "summary", ["incorrect", "too_long"], "  ملخّص ممتاز  ");
    expect(payload).toEqual({
      rating: 5,
      is_helpful: true,
      feedback_type: "general",
      reason_codes: [],
      comment: "ملخّص ممتاز",
    });
  });

  it("maps a low rating through the chosen reasons: first reason is feedback_type", () => {
    const payload = buildFeedbackPayload(2, "summary", ["not_grounded", "too_long"], "");
    expect(payload).toEqual({
      rating: 2,
      is_helpful: false,
      feedback_type: "not_grounded",
      reason_codes: ["not_grounded", "too_long"],
    });
    expect(payload).not.toHaveProperty("comment");
  });

  it("treats a middle rating as neither helpful nor unhelpful", () => {
    const payload = buildFeedbackPayload(3, "plan", ["too_hard"], "");
    expect(payload).toMatchObject({ rating: 3, is_helpful: null, feedback_type: "too_hard", reason_codes: ["too_hard"] });
  });

  it("drops reasons that do not belong to the kind of result being rated", () => {
    const payload = buildFeedbackPayload(1, "plan", ["incorrect", "too_hard"], "");
    expect(payload.reason_codes).toEqual(["too_hard"]);
    expect(payload.feedback_type).toBe("too_hard");
    // Nothing valid selected: general, and the rating still carries its helpfulness.
    expect(buildFeedbackPayload(1, "plan", ["incorrect"], "")).toMatchObject({
      feedback_type: "general",
      reason_codes: [],
      is_helpful: false,
    });
  });

  it("caps reasons at the limit, removes duplicates, and caps long comments", () => {
    const tooMany = ["incorrect", "not_grounded", "unclear", "too_long", "too_short"] as const;
    const payload = buildFeedbackPayload(1, "summary", tooMany, "x".repeat(MAX_RATING_COMMENT + 50));
    expect(payload.reason_codes).toHaveLength(MAX_RATING_REASONS);
    expect(payload.comment).toHaveLength(MAX_RATING_COMMENT);
    expect(buildFeedbackPayload(1, "summary", ["incorrect", "incorrect"], "").reason_codes).toEqual(["incorrect"]);
  });

  it("toggling a reason selects and deselects it, and never exceeds the cap", () => {
    let selected = toggleReason([], "incorrect");
    selected = toggleReason(selected, "unclear");
    selected = toggleReason(selected, "too_long");
    expect(selected).toHaveLength(3);
    expect(toggleReason(selected, "too_short")).toEqual(selected);
    expect(toggleReason(selected, "unclear")).toEqual(["incorrect", "too_long"]);
  });
});

describe("result rating labels and editor state", () => {
  it("maps result types to rating kinds and titles", () => {
    expect(ratingKindForResultType("summary")).toBe("summary");
    expect(ratingKindForResultType("study_plan")).toBe("plan");
    expect(ratingKindForResultType("quiz")).toBe("quiz");
    expect(ratingKindForResultType("transcription")).toBe("generic");
    expect(ratingTitle("summary")).toContain("الملخّص");
    expect(ratingTitle("plan")).toContain("الخطة");
    expect(ratingCommentLabel(2)).toContain("أخبرنا");
    expect(ratingCommentLabel(5)).toContain("أعجبك");
    expect(isLowRating(3)).toBe(true);
    expect(isLowRating(4)).toBe(false);
  });

  it("restores the editor from a saved low rating, limited to the kind's reasons", () => {
    const state = editorStateFromFeedback(
      "summary",
      saved({ rating: 2, is_helpful: false, feedback_type: "incorrect", reason_codes: ["incorrect", "too_hard", "bogus"], comment: "ملاحظة" }),
    );
    expect(state).toEqual({ rating: 2, reasons: ["incorrect"], comment: "ملاحظة" });
    // A high saved rating keeps its note and never restores problem reasons.
    expect(editorStateFromFeedback("summary", saved({ rating: 5, reason_codes: ["incorrect"], comment: "رائع" }))).toEqual({
      rating: 5,
      reasons: [],
      comment: "رائع",
    });
    expect(reasonsFor("quiz").map((reason) => reason.code)).toContain("too_easy");
  });
});

describe("matchesResultJob", () => {
  const job = {
    public_id: "11111111-1111-4111-b811-111111111111",
    character: "khota",
    status: "completed",
    result_type: "study_plan",
    result_id: "11",
  };
  it("accepts only a completed job that points at the exact result", () => {
    expect(matchesResultJob(job, "khota", "study_plan", 11)).toBe(true);
    expect(matchesResultJob({ ...job, status: "failed" }, "khota", "study_plan", 11)).toBe(false);
    expect(matchesResultJob({ ...job, character: "kholasa" }, "khota", "study_plan", 11)).toBe(false);
    expect(matchesResultJob({ ...job, result_type: "summary" }, "khota", "study_plan", 11)).toBe(false);
    expect(matchesResultJob({ ...job, result_id: "12" }, "khota", "study_plan", 11)).toBe(false);
    expect(matchesResultJob({ ...job, public_id: "not-a-uuid" }, "khota", "study_plan", 11)).toBe(false);
  });
});
