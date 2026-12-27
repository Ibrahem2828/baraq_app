export type MistakeCategory = "not_understood" | "forgot" | "rushed" | "other";
export type MistakeStatus = "active" | "mastered";
export type ReviewResult = "again" | "hard" | "good" | "easy";

export type MistakeEntry = {
  id: number;
  subject: number | null;
  subject_name: string | null;
  topic: string;
  question_text: string;
  student_answer_text: string;
  correct_answer_text: string;
  explanation: string;
  category: MistakeCategory;
  status: MistakeStatus;
  /** 0-based Leitner box; see utils/reviewSchedule. */
  box: number;
  next_review_at: string;
  review_count: number;
  last_reviewed_at: string | null;
  mastered_at: string | null;
  created_at: string;
};

export type MistakeFilters = { status?: MistakeStatus; subject?: number; category?: MistakeCategory };

export type MistakeCreateRequest = {
  subject?: number;
  topic?: string;
  question_text: string;
  student_answer_text?: string;
  correct_answer_text?: string;
  explanation?: string;
  category?: MistakeCategory;
};

export type Flashcard = { front?: string; back?: string; question?: string; answer?: string; [key: string]: unknown };

export type DueFlashcard = {
  summary: number;
  summary_title: string;
  flashcard_index: number;
  card: Flashcard;
  next_review_at: string | null;
};

export type ReviewQueueItem =
  | { kind: "mistake"; mistake: MistakeEntry; flashcard: null }
  | { kind: "flashcard"; mistake: null; flashcard: DueFlashcard };

export type FlashcardReviewRequest = { summary: number; flashcard_index: number; result: ReviewResult };

export type FlashcardReviewState = {
  summary: number;
  flashcard_index: number;
  box: number;
  next_review_at: string;
  review_count: number;
};
