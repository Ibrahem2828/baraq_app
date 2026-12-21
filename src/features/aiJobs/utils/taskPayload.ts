import type { CreateAIJobPayload } from "../types";

/**
 * One form drives the three student-facing AI tasks. These limits mirror what the backend accepts
 * (apps/ai_integration/services.py build_*_job_input); the server stays the authority, this only
 * stops a request that is certain to be rejected.
 */
export type AITaskCharacter = "fahes" | "khota" | "rasheed";

export const TASK_LIMITS = {
  questionCount: { min: 3, max: 50, fallback: 10 },
  dailyMinutes: { min: 20, max: 720 },
  sessionMinutes: { min: 15, max: 180 },
  planDays: { min: 1, max: 181 },
  topic: 300,
  instructions: 1000,
  learnerGoal: 500,
} as const;

export type QuestionTypeChoice = "mcq" | "true_false";
export type DifficultyChoice = "" | "easy" | "medium" | "hard";

export type TaskFormValues = {
  questionCount: string;
  questionTypes: QuestionTypeChoice[];
  difficulty: DifficultyChoice;
  topic: string;
  instructions: string;
  planDays: number;
  dailyMinutes: string;
  sessionMinutes: string;
  learnerGoal: string;
};

export const defaultTaskFormValues: TaskFormValues = {
  questionCount: String(TASK_LIMITS.questionCount.fallback),
  questionTypes: ["mcq", "true_false"],
  difficulty: "",
  topic: "",
  instructions: "",
  planDays: 7,
  dailyMinutes: "60",
  sessionMinutes: "45",
  learnerGoal: "",
};

export type SourceId = number | string;

export type TaskScope = {
  /** A whole folder. Cannot be combined with explicit sources (the backend rejects it). */
  collectionId?: SourceId | null;
  /** Explicitly chosen sources; one becomes `source`, several become `source_ids`. */
  sourceIds: SourceId[];
  subjectId?: number | null;
  /** Project public id, needed only when no source or folder supplies one. */
  projectPublicId?: string | null;
};

export type TaskErrors = Partial<Record<"questionCount" | "questionTypes" | "dailyMinutes" | "sessionMinutes" | "topic" | "instructions" | "learnerGoal" | "scope" | "subject", string>>;

const parseWhole = (raw: string): number | null => {
  const text = raw.trim();
  return /^\d+$/.test(text) ? Number(text) : null;
};

const inRange = (value: number | null, min: number, max: number) =>
  value !== null && value >= min && value <= max;

export const hasScope = (scope: TaskScope): boolean =>
  Boolean(scope.collectionId) || scope.sourceIds.length > 0;

/** A task needs a source or folder (Fahes) or at least a subject to anchor its project (Khota, Rasheed). */
export const validateTask = (character: AITaskCharacter, values: TaskFormValues, scope: TaskScope): TaskErrors => {
  const errors: TaskErrors = {};

  if (scope.collectionId && scope.sourceIds.length > 0) {
    errors.scope = "اختر مجلدًا كاملًا أو ملفات محددة، وليس الاثنين معًا.";
  }

  if (character === "fahes") {
    if (!hasScope(scope)) {
      errors.scope = "اختر ملفًا واحدًا على الأقل لنبني منه الاختبار.";
    }
    const count = parseWhole(values.questionCount);
    const { min, max } = TASK_LIMITS.questionCount;
    if (!inRange(count, min, max)) {
      errors.questionCount = `عدد الأسئلة بين ${min} و${max}.`;
    }
    if (values.questionTypes.length === 0) {
      errors.questionTypes = "اختر نوع أسئلة واحدًا على الأقل.";
    }
    if (values.topic.trim().length > TASK_LIMITS.topic) {
      errors.topic = `الموضوع أطول من ${TASK_LIMITS.topic} حرفًا.`;
    }
  }

  if (character === "khota") {
    const daily = parseWhole(values.dailyMinutes);
    if (!inRange(daily, TASK_LIMITS.dailyMinutes.min, TASK_LIMITS.dailyMinutes.max)) {
      errors.dailyMinutes = `وقتك اليومي بين ${TASK_LIMITS.dailyMinutes.min} و${TASK_LIMITS.dailyMinutes.max} دقيقة.`;
    }
    const session = parseWhole(values.sessionMinutes);
    if (!inRange(session, TASK_LIMITS.sessionMinutes.min, TASK_LIMITS.sessionMinutes.max)) {
      errors.sessionMinutes = `مدة الجلسة بين ${TASK_LIMITS.sessionMinutes.min} و${TASK_LIMITS.sessionMinutes.max} دقيقة.`;
    }
    if (!inRange(values.planDays, TASK_LIMITS.planDays.min, TASK_LIMITS.planDays.max)) {
      errors.scope = "مدة الخطة يجب ألا تتجاوز 180 يومًا.";
    }
  }

  if (character !== "fahes" && !scope.subjectId) {
    errors.subject = "اختر المادة أولًا.";
  }

  if (values.instructions.trim().length > TASK_LIMITS.instructions && character !== "rasheed") {
    errors.instructions = `التعليمات أطول من ${TASK_LIMITS.instructions} حرفًا.`;
  }
  if (character === "rasheed" && values.learnerGoal.trim().length > TASK_LIMITS.learnerGoal) {
    errors.learnerGoal = `الهدف أطول من ${TASK_LIMITS.learnerGoal} حرفًا.`;
  }

  return errors;
};

/** Local calendar date as YYYY-MM-DD (toISOString would shift it to UTC). */
export const toIsoDate = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const addDays = (date: Date, days: number): Date => {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
};

const optionalText = (value: string): string | undefined => {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
};

const scopeFields = (scope: TaskScope): Pick<CreateAIJobPayload, "source" | "source_ids" | "collection" | "subject" | "project"> => {
  const fields: Pick<CreateAIJobPayload, "source" | "source_ids" | "collection" | "subject" | "project"> = {};
  if (scope.collectionId) {
    fields.collection = scope.collectionId;
  } else if (scope.sourceIds.length === 1) {
    fields.source = Number(scope.sourceIds[0]);
  } else if (scope.sourceIds.length > 1) {
    fields.source_ids = scope.sourceIds.map(Number);
  }
  if (scope.subjectId) fields.subject = scope.subjectId;
  // A source or folder already carries its project; sending a different one is rejected.
  if (!hasScope(scope) && scope.projectPublicId) fields.project = scope.projectPublicId;
  return fields;
};

/** Callers validate first; this assumes the values are already in range. */
export const buildTaskPayload = (
  character: AITaskCharacter,
  values: TaskFormValues,
  scope: TaskScope,
  today: Date = new Date(),
): CreateAIJobPayload => {
  if (character === "fahes") {
    const input: Record<string, unknown> = {
      question_count: Number(values.questionCount),
      question_types: values.questionTypes,
    };
    if (values.difficulty) input.difficulty = values.difficulty;
    const topic = optionalText(values.topic);
    if (topic) input.topic = topic;
    const instructions = optionalText(values.instructions);
    if (instructions) input.instructions = instructions;
    return { task_type: "fahes_generate_quiz", ...scopeFields(scope), input };
  }

  if (character === "khota") {
    const input: Record<string, unknown> = {
      start_date: toIsoDate(today),
      end_date: toIsoDate(addDays(today, values.planDays - 1)),
      daily_available_minutes: Number(values.dailyMinutes),
      preferred_session_minutes: Number(values.sessionMinutes),
    };
    const instructions = optionalText(values.instructions);
    if (instructions) input.instructions = instructions;
    return { task_type: "khota_generate_plan", ...scopeFields(scope), input };
  }

  const input: Record<string, unknown> = {};
  const goal = optionalText(values.learnerGoal);
  if (goal) input.learner_goal = goal;
  return { task_type: "rasheed_recommendations", ...scopeFields(scope), input };
};
