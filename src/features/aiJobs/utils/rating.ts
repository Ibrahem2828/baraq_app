import type { AIFeedbackReason, AIFeedbackType, AIJobFeedbackRecord, SubmitAIJobFeedbackPayload } from "../types";

/** Which kind of result the student is rating; decides the wording and the reason chips. */
export type RatingKind = "summary" | "plan" | "quiz" | "generic";

export const RATING_VALUES = [1, 2, 3, 4, 5] as const;
export type RatingValue = (typeof RATING_VALUES)[number];

/** Short Arabic label for each star value, shown next to the stars and read by screen readers. */
export const RATING_LABELS: Record<RatingValue, string> = {
  1: "سيئ",
  2: "ضعيف",
  3: "مقبول",
  4: "جيد جداً",
  5: "ممتاز",
};

export type RatingReason = { code: AIFeedbackReason; label: string };

/**
 * Reasons a low or mixed rating can carry. Codes are the shared vocabulary
 * (backend FeedbackType choices and the AI service FeedbackIssue enum); only
 * the label is specific to the kind of result.
 */
const REASONS: Record<RatingKind, RatingReason[]> = {
  summary: [
    { code: "incorrect", label: "فيه معلومات غير دقيقة" },
    { code: "not_grounded", label: "معلومات ليست من الملف" },
    { code: "unclear", label: "غير واضح" },
    { code: "too_long", label: "طويل جداً" },
    { code: "too_short", label: "قصير جداً أو ناقص" },
    { code: "other", label: "غير ذلك" },
  ],
  plan: [
    { code: "too_hard", label: "المهام أكثر من وقتي" },
    { code: "not_grounded", label: "لا يعكس محتوى الملف" },
    { code: "unclear", label: "التوزيع غير واضح" },
    { code: "too_long", label: "المدة طويلة جداً" },
    { code: "too_short", label: "المدة قصيرة جداً" },
    { code: "other", label: "غير ذلك" },
  ],
  quiz: [
    { code: "incorrect", label: "أسئلة أو إجابات غير دقيقة" },
    { code: "not_grounded", label: "أسئلة خارج الملف" },
    { code: "too_hard", label: "صعب جداً" },
    { code: "too_easy", label: "سهل جداً" },
    { code: "unclear", label: "الصياغة غير واضحة" },
    { code: "other", label: "غير ذلك" },
  ],
  generic: [
    { code: "incorrect", label: "غير دقيقة" },
    { code: "unclear", label: "غير واضحة" },
    { code: "other", label: "غير ذلك" },
  ],
};

export const MAX_RATING_REASONS = 3;
export const MAX_RATING_COMMENT = 300;

export function reasonsFor(kind: RatingKind): RatingReason[] {
  return REASONS[kind] ?? REASONS.generic;
}

export function isRatingValue(value: number): value is RatingValue {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

/** A rating of 1-3 asks what can be improved; 4-5 is a positive rating. */
export function isLowRating(rating: number): boolean {
  return rating >= 1 && rating <= 3;
}

export function toggleReason(selected: readonly AIFeedbackReason[], code: AIFeedbackReason): AIFeedbackReason[] {
  if (selected.includes(code)) return selected.filter((item) => item !== code);
  if (selected.length >= MAX_RATING_REASONS) return [...selected];
  return [...selected, code];
}

/**
 * Map the student's stars, chosen reasons and optional note onto the backend
 * feedback contract: rating 1-5, is_helpful (true for 4-5, false for 1-2,
 * unknown for 3), a single feedback_type derived from the first chosen reason,
 * the full reason_codes list, and a trimmed comment when one was written.
 */
export function buildFeedbackPayload(
  rating: RatingValue,
  kind: RatingKind,
  selected: readonly AIFeedbackReason[],
  comment: string,
): SubmitAIJobFeedbackPayload {
  const allowed = new Set<AIFeedbackReason>(reasonsFor(kind).map((reason) => reason.code));
  const codes = isLowRating(rating)
    ? Array.from(new Set(selected.filter((code) => allowed.has(code)))).slice(0, MAX_RATING_REASONS)
    : [];
  const feedbackType: AIFeedbackType = codes[0] ?? "general";
  const text = comment.trim().slice(0, MAX_RATING_COMMENT);
  return {
    rating,
    is_helpful: rating >= 4 ? true : rating <= 2 ? false : null,
    feedback_type: feedbackType,
    reason_codes: codes,
    ...(text ? { comment: text } : {}),
  };
}

/** The rating kind a finished job maps to (drives wording and reason chips). */
export function ratingKindForResultType(resultType?: string | null): RatingKind {
  if (resultType === "summary") return "summary";
  if (resultType === "study_plan") return "plan";
  if (resultType === "quiz") return "quiz";
  return "generic";
}

export function ratingTitle(kind: RatingKind): string {
  switch (kind) {
    case "summary":
      return "ما رأيك بهذا الملخّص؟";
    case "plan":
      return "ما رأيك بهذه الخطة؟";
    case "quiz":
      return "ما رأيك بهذا الاختبار؟";
    default:
      return "ما رأيك بهذه النتيجة؟";
  }
}

export function ratingCommentLabel(rating: number): string {
  return isLowRating(rating) ? "أخبرنا بالمزيد (اختياري)" : "ما الذي أعجبك؟ (اختياري)";
}

/** The stored rating expressed as editor state (reasons limited to the ones this kind offers). */
export function editorStateFromFeedback(
  kind: RatingKind,
  feedback: AIJobFeedbackRecord,
): { rating: RatingValue | 0; reasons: AIFeedbackReason[]; comment: string } {
  const rating = isRatingValue(feedback.rating) ? feedback.rating : 0;
  const allowed = new Set<AIFeedbackReason>(reasonsFor(kind).map((reason) => reason.code));
  const reasons = isLowRating(rating)
    ? Array.from(new Set((feedback.reason_codes ?? []).filter((code): code is AIFeedbackReason => allowed.has(code as AIFeedbackReason)))).slice(0, MAX_RATING_REASONS)
    : [];
  return { rating, reasons, comment: (feedback.comment ?? "").slice(0, MAX_RATING_COMMENT) };
}
