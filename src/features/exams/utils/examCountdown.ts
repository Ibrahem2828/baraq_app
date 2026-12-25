/**
 * Exam countdown dates are calendar days, not instants. The difference is taken between two
 * local calendar dates (both converted to a UTC midnight of the same y/m/d), so a daylight-saving
 * change or the time of day can never shift the result; never floor `timestamp / 86400000`.
 */
const MS_PER_DAY = 86_400_000;

export type ExamPhase = "build" | "consolidate" | "final" | "today" | "finished";

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse a YYYY-MM-DD string to a day number (days since epoch), or null when it is not a real date. */
export const parseDayNumber = (value: string): number | null => {
  const match = DATE_ONLY.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  return Math.round(utc / MS_PER_DAY);
};

/** The device-local calendar day of an instant, as a day number. */
export const localDayNumber = (now: Date): number =>
  Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / MS_PER_DAY);

/** Whole calendar days from `now` (local) until the exam date: 0 today, negative once past; null if the date is invalid. */
export const daysUntilExam = (examDate: string, now: Date = new Date()): number | null => {
  const exam = parseDayNumber(examDate);
  return exam === null ? null : exam - localDayNumber(now);
};

export const examPhase = (daysRemaining: number): ExamPhase => {
  if (daysRemaining < 0) return "finished";
  if (daysRemaining === 0) return "today";
  if (daysRemaining <= 3) return "final";
  if (daysRemaining <= 14) return "consolidate";
  return "build";
};

export const EXAM_PHASE_LABELS: Record<ExamPhase, string> = {
  build: "بناء الفهم",
  consolidate: "التثبيت والتدريب",
  final: "المراجعة الأخيرة",
  today: "يوم الامتحان",
  finished: "انتهى",
};

export const EXAM_PHASE_TONES: Record<ExamPhase, "blue" | "purple" | "gold" | "red" | "neutral"> = {
  build: "blue",
  consolidate: "purple",
  final: "gold",
  today: "red",
  finished: "neutral",
};

export const daysRemainingLabel = (daysRemaining: number): string => {
  if (daysRemaining < 0) return "انتهى";
  if (daysRemaining === 0) return "اليوم";
  if (daysRemaining === 1) return "غدًا";
  if (daysRemaining === 2) return "بعد يومين";
  if (daysRemaining <= 10) return `بعد ${daysRemaining} أيام`;
  return `بعد ${daysRemaining} يومًا`;
};

export type ExamCountdown<T extends { exam_date: string }> = T & { daysRemaining: number; phase: ExamPhase };

/** Exams with a valid date, upcoming first (soonest first), then finished ones (most recent first). */
export const sortExams = <T extends { exam_date: string }>(exams: readonly T[], now: Date = new Date()): ExamCountdown<T>[] => {
  const withDays: ExamCountdown<T>[] = [];
  for (const exam of exams) {
    const daysRemaining = daysUntilExam(exam.exam_date, now);
    if (daysRemaining === null) continue;
    withDays.push({ ...exam, daysRemaining, phase: examPhase(daysRemaining) });
  }
  const upcoming = withDays.filter((e) => e.daysRemaining >= 0).sort((a, b) => a.daysRemaining - b.daysRemaining);
  const past = withDays.filter((e) => e.daysRemaining < 0).sort((a, b) => b.daysRemaining - a.daysRemaining);
  return [...upcoming, ...past];
};

/** The soonest exam that is today or later, or undefined. */
export const nextExam = <T extends { exam_date: string }>(exams: readonly T[], now: Date = new Date()): ExamCountdown<T> | undefined =>
  sortExams(exams, now).find((e) => e.daysRemaining >= 0);
