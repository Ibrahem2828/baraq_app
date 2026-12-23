import type { MistakeCategory, MistakeStatus, ReviewQueueItem, ReviewResult } from "../types";

/** Mirrors apps/mistakes/scheduling.py: the Leitner ladder, in days, indexed by box. */
export const REVIEW_INTERVALS_DAYS = [1, 2, 4, 7, 14, 30, 60] as const;
export const MAX_BOX = REVIEW_INTERVALS_DAYS.length - 1;

const MS_PER_DAY = 86_400_000;

export const CATEGORY_LABELS: Record<MistakeCategory, string> = {
  not_understood: "لم أفهمها",
  forgot: "نسيتها",
  rushed: "تسرّعت",
  other: "أخرى",
};
export const CATEGORY_ORDER: MistakeCategory[] = ["not_understood", "forgot", "rushed", "other"];

export const RESULT_LABELS: Record<ReviewResult, string> = {
  again: "نسيتها",
  hard: "صعبة",
  good: "تذكرتها",
  easy: "سهلة",
};

/** The local calendar day of an instant as a day number; DST and time of day cannot shift it. */
export const localDayNumber = (date: Date): number =>
  Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY);

const toDate = (value: string | Date): Date | null => {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Whole local calendar days from today until the review date: 0 today, negative when overdue; null if unparseable. */
export const daysUntilReview = (nextReviewAt: string, now: Date = new Date()): number | null => {
  const date = toDate(nextReviewAt);
  return date ? localDayNumber(date) - localDayNumber(now) : null;
};

/** Due today = scheduled for today (any hour) or earlier, by the device's calendar day. */
export const isDueToday = (nextReviewAt: string, now: Date = new Date()): boolean => {
  const days = daysUntilReview(nextReviewAt, now);
  return days !== null && days <= 0;
};

/** Number of active entries due today; mastered entries are never due. */
export const countDueToday = (
  entries: readonly { status: MistakeStatus; next_review_at: string }[],
  now: Date = new Date(),
): number => entries.filter((entry) => entry.status === "active" && isDueToday(entry.next_review_at, now)).length;

/** 0..100: how far up the ladder an entry is; mastered is always 100. */
export const boxProgressPercent = (box: number, status: MistakeStatus = "active"): number => {
  if (status === "mastered") return 100;
  const clamped = Math.min(Math.max(Math.trunc(box) || 0, 0), MAX_BOX);
  return Math.round((clamped / MAX_BOX) * 100);
};

export const boxLabel = (box: number, status: MistakeStatus = "active"): string => {
  if (status === "mastered") return "متقنة";
  const clamped = Math.min(Math.max(Math.trunc(box) || 0, 0), MAX_BOX);
  return `المرحلة ${clamped + 1} من ${MAX_BOX + 1}`;
};

const daysPhrase = (n: number): string => {
  if (n === 1) return "يوم";
  if (n === 2) return "يومين";
  return n <= 10 ? `${n} أيام` : `${n} يومًا`;
};

/** "المراجعة التالية" text for a card: mastered, overdue, today, tomorrow or in N days. */
export const nextReviewLabel = (
  nextReviewAt: string,
  status: MistakeStatus = "active",
  now: Date = new Date(),
): string => {
  if (status === "mastered") return "أتقنتها";
  const days = daysUntilReview(nextReviewAt, now);
  if (days === null) return "";
  if (days < 0) return `متأخرة ${daysPhrase(-days)}`;
  if (days === 0) return "مستحقة اليوم";
  if (days === 1) return "غدًا";
  return `بعد ${daysPhrase(days)}`;
};

/** The box a review result moves an entry to (mirrors scheduling.next_box). */
export const nextBox = (box: number, result: ReviewResult): number => {
  if (result === "again") return 0;
  if (result === "hard") return Math.max(0, box - 1);
  if (result === "good") return Math.min(MAX_BOX, box + 1);
  return Math.min(MAX_BOX, box + 2);
};

export const intervalAfter = (box: number, result: ReviewResult): number =>
  REVIEW_INTERVALS_DAYS[nextBox(box, result)] ?? REVIEW_INTERVALS_DAYS[0];

/** Stable key for a queue row (mistake id or summary#index). */
export const queueItemKey = (item: ReviewQueueItem): string =>
  item.kind === "mistake" ? `m${item.mistake.id}` : `f${item.flashcard.summary}#${item.flashcard.flashcard_index}`;

/** Prompt and answer text of a flashcard, tolerant of front/back and question/answer shapes. */
export const flashcardSides = (card: Record<string, unknown>): { front: string; back: string } => {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    front: text(card.front) || text(card.question) || text(card.q),
    back: text(card.back) || text(card.answer) || text(card.a),
  };
};
