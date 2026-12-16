import type {
  DifficultyLevel,
  GenerationType,
  SubjectSummary,
} from "../../studyPlans/types";

export type { DifficultyLevel, GenerationType, SubjectSummary };

export type QuizType = "practice" | "exam" | "quick";

export type QuizStatus = "draft" | "published" | "archived";

export type QuestionType = "mcq" | "true_false" | "short_answer";

export type AttemptStatus = "in_progress" | "submitted" | "abandoned";

export type QuizChoice = {
  id: number;
  text: string;
  order: number;
};

export type QuizQuestion = {
  id: number;
  text: string;
  question_type: QuestionType;
  difficulty_level: DifficultyLevel;
  order: number;
  points: number;
  choices: QuizChoice[];
};

export type QuizAttemptMini = {
  id: number;
  quiz: QuizListItem;
  status: AttemptStatus;
  started_at: string;
  submitted_at: string | null;
  score: string;
  max_score: string;
  percentage: string;
  correct_answers_count: number;
  wrong_answers_count: number;
  unanswered_count: number;
  duration_seconds: number | null;
};

export type QuizListItem = {
  id: number;
  title: string;
  subject: SubjectSummary;
  topic: string;
  difficulty_level: DifficultyLevel;
  quiz_type: QuizType;
  generation_type: GenerationType;
  status: QuizStatus;
  questions_count: number;
  time_limit_minutes: number | null;
  created_at: string;
};

export type QuizDetail = QuizListItem & {
  description: string;
  ai_request_id?: string | null;
  updated_at: string;
  questions: QuizQuestion[];
  attempts_count: number;
  last_attempt: QuizAttemptMini | null;
};

export type QuizAttemptQuizSnapshot = {
  id: number;
  title: string;
  description: string;
  topic: string;
  difficulty_level: DifficultyLevel;
  quiz_type: QuizType;
  generation_type: GenerationType;
  status: QuizStatus;
  questions_count: number;
  time_limit_minutes: number | null;
  subject: SubjectSummary;
  questions: QuizQuestion[];
};

export type QuizCreateRequest = {
  /** Public id of the student's project; the backend refuses a quiz without one. */
  project: string;
  subject: number;
  title: string;
  description?: string;
  topic?: string;
  difficulty_level: DifficultyLevel;
  quiz_type: QuizType;
  generation_type: GenerationType;
  questions_count: number;
  time_limit_minutes?: number;
  question_types?: QuestionType[];
};

export type StudentAnswer = {
  id: number;
  question: number;
  selected_choice: number | null;
  text_answer: string | null;
  created_at: string;
  updated_at: string;
};

export type SubmitAnswerRequest = {
  question: number;
  selected_choice?: number | null;
  text_answer?: string | null;
};

export type SubmitQuizRequest = {
  answers: SubmitAnswerRequest[];
};

export type QuizAttempt = {
  id: number;
  quiz: QuizListItem;
  status: AttemptStatus;
  started_at: string;
  submitted_at: string | null;
  score: string;
  max_score: string;
  percentage: string;
  correct_answers_count: number;
  wrong_answers_count: number;
  unanswered_count: number;
  duration_seconds: number | null;
};

export type QuizAttemptDetail = {
  id: number;
  quiz: QuizAttemptQuizSnapshot;
  status: AttemptStatus;
  started_at: string;
  submitted_at: string | null;
  score: string;
  max_score: string;
  percentage: string;
  correct_answers_count: number;
  wrong_answers_count: number;
  unanswered_count: number;
  duration_seconds: number | null;
  answers: StudentAnswer[];
};

export type QuizAttemptStartResponse = {
  attempt_id: number;
  quiz: QuizAttemptDetail;
  questions: QuizQuestion[];
  started_at: string;
  time_limit_minutes: number | null;
  status: AttemptStatus;
};

export type QuestionResultChoice = QuizChoice & {
  is_correct: boolean;
};

export type QuestionResult = {
  question_id: number;
  text: string;
  question_type: QuestionType;
  difficulty_level: DifficultyLevel;
  order: number;
  points: number;
  choices: QuestionResultChoice[];
  correct_choice: QuestionResultChoice | null;
  selected_choice: QuestionResultChoice | null;
  text_answer: string;
  is_correct: boolean;
  explanation: string;
  points_awarded: string;
};

export type QuizResult = {
  attempt: QuizAttempt;
  quiz: QuizDetail;
  answers: QuestionResult[];
  correct_answers_count: number;
  wrong_answers_count: number;
  unanswered_count: number;
  percentage: string;
  recommendations: string[];
};
